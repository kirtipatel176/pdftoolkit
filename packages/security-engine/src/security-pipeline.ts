import {
  DEVICE_PROCESSING_LIMITS,
  SECURITY_ERROR_CATALOG,
  formatDecimalBytes,
} from "@pdftoolkit/config";
import type {
  DeviceProcessingLimits,
  FileValidationPipelineResult,
  SecurityErrorCode,
  SupportedFormat,
} from "@pdftoolkit/types";
import {
  ImageValidationEngine,
  PDFStructureValidator,
  PdfResourceError,
  SignatureValidator,
  hasPdfTrailer,
  withRecoveredXrefPointer,
} from "@pdftoolkit/validation-engine";
import {
  PDFActiveContentInspector,
  type ActiveContentMode,
} from "./pdf-active-content-inspector";
import { PDFEncryptionDetector } from "./pdf-encryption-detector";
import { PDFLoadError, runIsolatedQpdf } from "./wasm-loader";

interface ValidationInput {
  bytes: Uint8Array;
  filename: string;
  allowedFormats: readonly SupportedFormat[];
  maxFileSizeBytes: number;
  deviceLimits?: DeviceProcessingLimits;
  mode?: ActiveContentMode;
  password?: string;
  signal?: AbortSignal;
}

async function rewrite(
  bytes: Uint8Array,
  signal?: AbortSignal,
  password?: string,
) {
  const args =
    password === undefined
      ? ["--preserve-unreferenced"]
      : [`--password=${password}`, "--decrypt"];
  const result = await runIsolatedQpdf({
    inputFiles: [{ path: "/input.pdf", bytes }],
    args: [...args, "--stream-data=preserve", "/input.pdf", "/output.pdf"],
    outputPath: "/output.pdf",
    signal,
  });
  if (result.exitCode === 0 || result.exitCode === 3) return result.outputBytes;
  if (/invalid password/i.test(result.stderr)) return null;
  return undefined;
}

export class SecurityValidationPipeline {
  static async validateFileBytes(
    params: ValidationInput,
  ): Promise<FileValidationPipelineResult> {
    const basic = this.validateSignature(params);
    if (!basic.accepted || basic.detectedFormat !== "pdf") return basic;
    const limits = params.deviceLimits ?? DEVICE_PROCESSING_LIMITS.desktop;
    const fail = (
      errorCode: SecurityErrorCode,
      extra: Partial<FileValidationPipelineResult> = {},
    ): FileValidationPipelineResult => ({
      ...basic,
      accepted: false,
      lifecycleState: "REJECTED",
      errorCode,
      userMessage: SECURITY_ERROR_CATALOG[errorCode].message,
      ...extra,
    });
    const warnings: string[] = [];
    let bytes = params.bytes;
    let repaired = false;
    for (;;) {
      try {
        const trailerOk = hasPdfTrailer(bytes);
        let encryption = await PDFEncryptionDetector.detect(bytes);
        if (!encryption.supported)
          return fail("UNSUPPORTED_ENCRYPTION", { pdfEncryption: encryption });
        if (encryption.isEncrypted) {
          let unlocked = await rewrite(bytes, params.signal, "");
          if (unlocked === null && params.password)
            unlocked = await rewrite(bytes, params.signal, params.password);
          if (unlocked === null)
            return params.password
              ? fail("INVALID_PDF_PASSWORD")
              : fail("PDF_PASSWORD_REQUIRED", {
                  lifecycleState: "PASSWORD_REQUIRED",
                  pdfEncryption: encryption,
                });
          if (!unlocked) return fail("MALFORMED_PDF");
          bytes = unlocked;
          encryption = { ...encryption, requiresPassword: false };
          warnings.push(
            "This PDF was unlocked for processing. The output will be unencrypted unless you protect it again.",
          );
        } else if (!trailerOk) throw new Error("Recover trailer");
        const parsed = await PDFStructureValidator.inspect(
          bytes,
          limits.deviceClass,
        );
        const pdfStructure = parsed.structure;
        if (pdfStructure.pageCount > limits.maxPdfPagesPerFile)
          return fail("PAGE_LIMIT_EXCEEDED", {
            pdfStructure,
            userMessage: `This PDF has ${pdfStructure.pageCount} pages. Your device allows ${limits.maxPdfPagesPerFile} pages per file.`,
          });
        const { workingBytes, ...pdfActiveContent } =
          await PDFActiveContentInspector.inspect(parsed, params.mode);
        const details = {
          pdfStructure,
          pdfActiveContent,
          pdfEncryption: encryption,
        };
        if (!pdfActiveContent.safeToProcess)
          return fail("UNSUPPORTED_ACTIVE_CONTENT", {
            ...details,
            userMessage: pdfActiveContent.rejectedReasons[0],
          });
        if (workingBytes) {
          const clean = await PDFStructureValidator.inspect(
            workingBytes,
            limits.deviceClass,
          );
          const check = await PDFActiveContentInspector.inspect(
            clean,
            "strict",
          );
          if (
            !check.safeToProcess ||
            clean.structure.pageCount !== pdfStructure.pageCount
          )
            return fail("OUTPUT_VALIDATION_FAILED");
        }
        return {
          ...basic,
          ...details,
          workingBytes:
            workingBytes ?? (bytes === params.bytes ? undefined : bytes),
          warnings: [...warnings, ...pdfActiveContent.warnings],
        };
      } catch (error) {
        if (error instanceof PDFLoadError) return fail("WORKER_FAILURE");
        if (error instanceof PdfResourceError)
          return fail("RESOURCE_LIMIT_EXCEEDED");
        if (repaired || bytes !== params.bytes || params.signal?.aborted)
          return fail("MALFORMED_PDF");
        const candidate = hasPdfTrailer(bytes)
          ? bytes
          : withRecoveredXrefPointer(bytes);
        const fixed = await rewrite(candidate, params.signal).catch(
          () => undefined,
        );
        if (!fixed) return fail("MALFORMED_PDF");
        repaired = true;
        bytes = fixed;
        warnings.push(
          "We repaired the PDF structure in a working copy. Check the pages before sharing.",
        );
      }
    }
  }

  static validateImageBytes(
    params: ValidationInput,
  ): FileValidationPipelineResult {
    const result = this.validateSignature(params);
    if (result.accepted && result.detectedFormat === "pdf")
      return {
        ...result,
        accepted: false,
        lifecycleState: "REJECTED",
        errorCode: "INVALID_FILE_TYPE",
      };
    return result;
  }

  private static validateSignature(
    params: ValidationInput,
  ): FileValidationPipelineResult {
    const deviceLimits =
      params.deviceLimits ?? DEVICE_PROCESSING_LIMITS.desktop;
    const warnings: string[] = [];

    // Stage 2: Empty & Size checks
    if (params.bytes.length === 0) {
      return {
        accepted: false,
        lifecycleState: "REJECTED",
        sanitizedFilename: params.filename,
        detectedFormat: null,
        errorCode: "EMPTY_FILE",
        userMessage: SECURITY_ERROR_CATALOG.EMPTY_FILE.message,
        warnings,
      };
    }

    if (params.bytes.length > params.maxFileSizeBytes) {
      return {
        accepted: false,
        lifecycleState: "REJECTED",
        sanitizedFilename: params.filename,
        detectedFormat: null,
        errorCode: "FILE_TOO_LARGE",
        userMessage: `This file is ${formatDecimalBytes(params.bytes.length)}. Your device allows ${formatDecimalBytes(params.maxFileSizeBytes)}. Try compressing it first.`,
        warnings,
      };
    }

    // Stage 3 & 4: Binary signature & Format identification
    const sig = SignatureValidator.inspect(params.bytes, params.filename);
    if (!sig.valid || !sig.detectedExtension) {
      const isUnsafe = sig.reasons.some((r) => r.includes("disallowed"));
      const code = isUnsafe ? "UNSAFE_FILE" : "INVALID_FILE_SIGNATURE";
      return {
        accepted: false,
        lifecycleState: "REJECTED",
        sanitizedFilename: sig.sanitizedFilename,
        detectedFormat: null,
        errorCode: code,
        userMessage: sig.reasons[0] ?? SECURITY_ERROR_CATALOG[code].message,
        warnings,
      };
    }

    const detected = sig.detectedExtension as SupportedFormat;
    const allowedNormalized: readonly SupportedFormat[] =
      params.allowedFormats.map((f) => (f === "jpeg" ? "jpg" : f));
    if (!allowedNormalized.includes(detected)) {
      return {
        accepted: false,
        lifecycleState: "REJECTED",
        sanitizedFilename: sig.sanitizedFilename,
        detectedFormat: detected,
        errorCode: "INVALID_FILE_TYPE",
        userMessage: SECURITY_ERROR_CATALOG.INVALID_FILE_TYPE.message,
        warnings,
      };
    }

    if (detected === "pdf")
      return {
        accepted: true,
        lifecycleState: "VALIDATED",
        sanitizedFilename: sig.sanitizedFilename,
        detectedFormat: detected,
        warnings,
      };

    // Stage 5-9 for Images (JPG, PNG, WebP, HEIC)
    const img = ImageValidationEngine.validate(
      params.bytes,
      detected as "jpg" | "png" | "webp" | "heic",
      {
        maxMegapixels: deviceLimits.maxImageMegapixels,
        allowAnimated: true,
      },
    );
    if (!img.valid) {
      const isDim = img.reasons.some((r) => r.includes("dimensions"));
      const isPixel = img.reasons.some((r) => r.includes("MP"));
      const code = isDim
        ? "INVALID_IMAGE_DIMENSIONS"
        : isPixel
          ? "PIXEL_LIMIT_EXCEEDED"
          : "MALFORMED_FILE";
      return {
        accepted: false,
        lifecycleState: "REJECTED",
        sanitizedFilename: sig.sanitizedFilename,
        detectedFormat: detected,
        errorCode: code,
        userMessage: img.reasons[0] ?? SECURITY_ERROR_CATALOG[code].message,
        warnings,
        imageInfo: img,
      };
    }

    if (img.isAnimatedOrMultiFrame) {
      warnings.push(
        "Animated image detected: browser processing will export a static single-frame image.",
      );
    }

    return {
      accepted: true,
      lifecycleState: "VALIDATED",
      sanitizedFilename: sig.sanitizedFilename,
      detectedFormat: detected,
      warnings,
      imageInfo: img,
    };
  }
}
