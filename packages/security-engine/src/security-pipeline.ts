import {
  DEVICE_PROCESSING_LIMITS,
  SECURITY_ERROR_CATALOG,
} from "@pdftoolkit/config";
import type {
  DeviceProcessingLimits,
  FileValidationPipelineResult,
  SupportedFormat,
} from "@pdftoolkit/types";
import {
  ImageValidationEngine,
  PDFStructureValidator,
  SignatureValidator,
} from "@pdftoolkit/validation-engine";
import { PDFActiveContentInspector } from "./pdf-active-content-inspector";
import { PDFEncryptionDetector } from "./pdf-encryption-detector";
import { PDFResourceLimitManager } from "./resource-limit-manager";

export class SecurityValidationPipeline {
  /**
   * Executes the centralized multi-stage validation pipeline on raw file bytes.
   * Rejects any file that fails signature, structural, encryption, active content,
   * or resource checks before processing is authorized.
   */
  static validateFileBytes(params: {
    bytes: Uint8Array;
    filename: string;
    allowedFormats: readonly SupportedFormat[];
    maxFileSizeBytes: number;
    deviceLimits?: DeviceProcessingLimits;
  }): FileValidationPipelineResult {
    const deviceLimits = params.deviceLimits ?? DEVICE_PROCESSING_LIMITS.desktop;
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
        userMessage: SECURITY_ERROR_CATALOG.FILE_TOO_LARGE.message,
        warnings,
      };
    }

    // Stage 3 & 4: Binary signature & Format identification
    const sig = SignatureValidator.inspect(params.bytes, params.filename);
    if (!sig.valid || !sig.detectedExtension) {
      const isUnsafe = sig.reasons.some((r) => r.includes("disallowed") || r.includes("SVG/HTML"));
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

    // Stage 5-9 for PDF
    if (detected === "pdf") {
      const encryption = PDFEncryptionDetector.detect(params.bytes);
      if (encryption.isEncrypted && !encryption.supported) {
        return {
          accepted: false,
          lifecycleState: "REJECTED",
          sanitizedFilename: sig.sanitizedFilename,
          detectedFormat: "pdf",
          errorCode: "UNSUPPORTED_ENCRYPTION",
          userMessage: SECURITY_ERROR_CATALOG.UNSUPPORTED_ENCRYPTION.message,
          warnings,
          pdfEncryption: encryption,
        };
      }

      if (encryption.isEncrypted && encryption.requiresPassword) {
        return {
          accepted: false,
          lifecycleState: "PASSWORD_REQUIRED",
          sanitizedFilename: sig.sanitizedFilename,
          detectedFormat: "pdf",
          errorCode: "PDF_PASSWORD_REQUIRED",
          userMessage: SECURITY_ERROR_CATALOG.PDF_PASSWORD_REQUIRED.message,
          warnings,
          pdfEncryption: encryption,
        };
      }

      const structure = PDFStructureValidator.inspect(params.bytes);
      if (!structure.valid) {
        const isResource = structure.reasons.some(
          (r) => r.includes("limit") || r.includes("exceeds")
        );
        const code = isResource ? "RESOURCE_LIMIT_EXCEEDED" : "MALFORMED_PDF";
        return {
          accepted: false,
          lifecycleState: "REJECTED",
          sanitizedFilename: sig.sanitizedFilename,
          detectedFormat: "pdf",
          errorCode: code,
          userMessage: structure.reasons[0] ?? SECURITY_ERROR_CATALOG[code].message,
          warnings,
          pdfStructure: structure,
          pdfEncryption: encryption,
        };
      }

      if (structure.pageCount > deviceLimits.maxPdfPagesPerFile) {
        return {
          accepted: false,
          lifecycleState: "REJECTED",
          sanitizedFilename: sig.sanitizedFilename,
          detectedFormat: "pdf",
          errorCode: "PAGE_LIMIT_EXCEEDED",
          userMessage: `PDF has ${structure.pageCount} pages, exceeding the ${deviceLimits.maxPdfPagesPerFile} page limit.`,
          warnings,
          pdfStructure: structure,
          pdfEncryption: encryption,
        };
      }

      const activeContent = PDFActiveContentInspector.inspect(params.bytes);
      if (!activeContent.safeToProcess) {
        return {
          accepted: false,
          lifecycleState: "REJECTED",
          sanitizedFilename: sig.sanitizedFilename,
          detectedFormat: "pdf",
          errorCode: "UNSUPPORTED_ACTIVE_CONTENT",
          userMessage:
            activeContent.rejectedReasons[0] ??
            SECURITY_ERROR_CATALOG.UNSUPPORTED_ACTIVE_CONTENT.message,
          warnings: activeContent.warnings,
          pdfStructure: structure,
          pdfActiveContent: activeContent,
          pdfEncryption: encryption,
        };
      }

      const resourceCheck =
        PDFResourceLimitManager.validateStructureResources(structure);
      if (!resourceCheck.allowed) {
        return {
          accepted: false,
          lifecycleState: "REJECTED",
          sanitizedFilename: sig.sanitizedFilename,
          detectedFormat: "pdf",
          errorCode: "RESOURCE_LIMIT_EXCEEDED",
          userMessage:
            resourceCheck.reason ??
            SECURITY_ERROR_CATALOG.RESOURCE_LIMIT_EXCEEDED.message,
          warnings: activeContent.warnings,
          pdfStructure: structure,
          pdfActiveContent: activeContent,
          pdfEncryption: encryption,
        };
      }

      if (structure.hasDigitalSignature || activeContent.hasDigitalSignatures) {
        warnings.push(
          SECURITY_ERROR_CATALOG.SIGNATURE_INVALIDATION_WARNING.message
        );
      }

      return {
        accepted: true,
        lifecycleState: "VALIDATED",
        sanitizedFilename: sig.sanitizedFilename,
        detectedFormat: "pdf",
        warnings: [...warnings, ...activeContent.warnings],
        pdfStructure: structure,
        pdfActiveContent: activeContent,
        pdfEncryption: encryption,
      };
    }

    // Stage 5-9 for Images (JPG, PNG, WebP, HEIC)
    const img = ImageValidationEngine.validate(
      params.bytes,
      detected as "jpg" | "png" | "webp" | "heic",
      {
        maxMegapixels: deviceLimits.maxImageMegapixels,
        allowAnimated: true,
      }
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
        "Animated image detected: browser processing will export a static single-frame image."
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
