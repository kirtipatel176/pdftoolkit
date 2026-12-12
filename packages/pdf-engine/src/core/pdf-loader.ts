import { PDFDocument } from "pdf-lib";
import {
  PDFEncryptionDetector,
  SecurityValidationPipeline,
} from "@pdftoolkit/security-engine";
import { SignatureValidator } from "@pdftoolkit/validation-engine";
import type {
  DeviceProcessingLimits,
  PDFEncryptionInfo,
  ProcessingErrorCode,
  SupportedFormat,
} from "@pdftoolkit/types";
import type { PDFInputFile } from "./pdf-types";
import { QpdfEngineAdapter } from "../wasm/engine-adapter";

export interface LoadedPdfDocument {
  file: PDFInputFile;
  doc: PDFDocument;
  pageCount: number;
  warnings: string[];
  wasEncrypted: boolean;
  decryptedBytes: Uint8Array;
  encryptionInfo?: PDFEncryptionInfo;
}

export class PDFLoadError extends Error {
  constructor(
    public readonly code: ProcessingErrorCode,
    message: string
  ) {
    super(message);
  }
}

export class PDFDocumentLoader {
  /**
   * Validates the raw PDF through Phase 3 SecurityValidationPipeline before
   * loading into pdf-lib. Never uses ignoreEncryption to bypass encryption.
   * When an authorized password is provided for a supported encrypted PDF,
   * decrypts via QPDF WASM first and validates the decrypted document bytes.
   */
  static async loadValidatedPdf(
    file: PDFInputFile,
    deviceLimits: DeviceProcessingLimits,
    options?: { password?: string; signal?: AbortSignal }
  ): Promise<LoadedPdfDocument> {
    if (file.bytes.length === 0) {
      throw new PDFLoadError("EMPTY_FILE", "The selected PDF file is 0 bytes.");
    }
    if (file.bytes.length > deviceLimits.maxPdfFileSizeBytes) {
      throw new PDFLoadError(
        "FILE_TOO_LARGE",
        "The selected PDF exceeds the maximum allowed size for this device."
      );
    }

    const sig = SignatureValidator.inspect(file.bytes, file.filename);
    if (!sig.valid || sig.detectedExtension !== "pdf") {
      throw new PDFLoadError(
        "INVALID_FILE_SIGNATURE",
        sig.reasons[0] ?? "File does not match a valid PDF signature."
      );
    }

    const encryption = PDFEncryptionDetector.detect(file.bytes);
    let workingBytes = file.bytes;
    const preWarnings: string[] = [];
    let wasEncrypted = false;

    if (encryption.isEncrypted) {
      if (!encryption.supported) {
        throw new PDFLoadError(
          "UNSUPPORTED_ENCRYPTION",
          "This PDF uses certificate, DRM, or an unsupported encryption handler."
        );
      }

      const pw = options?.password ?? file.password;
      if (!pw) {
        throw new PDFLoadError(
          "PDF_PASSWORD_REQUIRED",
          `PDF "${file.filename}" is password-protected. Enter the password to continue.`
        );
      }

      workingBytes = await QpdfEngineAdapter.decrypt(
        file.bytes,
        pw,
        options?.signal
      );
      wasEncrypted = true;
      preWarnings.push(
        "Encrypted PDF was unlocked for processing; generated output will be unencrypted unless re-protected."
      );
    }

    const security = SecurityValidationPipeline.validateFileBytes({
      bytes: workingBytes,
      filename: file.filename,
      allowedFormats: ["pdf"],
      maxFileSizeBytes: deviceLimits.maxPdfFileSizeBytes,
      deviceLimits,
    });

    if (!security.accepted) {
      throw new PDFLoadError(
        (security.errorCode as ProcessingErrorCode | undefined) ?? "PDF_LOAD_FAILED",
        security.userMessage ?? "PDF failed security validation."
      );
    }

    const doc = await PDFDocument.load(workingBytes, { ignoreEncryption: false }).catch(() => {
      throw new PDFLoadError(
        "PDF_LOAD_FAILED",
        `Could not load "${file.filename}". The PDF may use unsupported compression or encryption.`
      );
    });

    // The byte-level inspection may be unable to count pages stored in PDF
    // object streams. Verify the decoded page tree before processing.
    const pageCount = doc.getPageCount();
    if (pageCount > deviceLimits.maxPdfPagesPerFile) {
      throw new PDFLoadError(
        "PAGE_LIMIT_EXCEEDED",
        `This PDF has ${pageCount} pages. Your device can process up to ${deviceLimits.maxPdfPagesPerFile} pages per file.`
      );
    }

    const warnings = [...preWarnings, ...security.warnings];
    if (security.pdfActiveContent?.hasForms) {
      warnings.push(
        "Interactive forms detected; form behavior may not be preserved across all operations."
      );
    }

    return {
      file,
      doc,
      pageCount,
      warnings: [...new Set(warnings)],
      wasEncrypted,
      decryptedBytes: workingBytes,
      encryptionInfo: encryption,
    };
  }

  static validateImageInput(
    file: PDFInputFile,
    allowedFormats: readonly SupportedFormat[],
    deviceLimits: DeviceProcessingLimits
  ): string[] {
    const security = SecurityValidationPipeline.validateFileBytes({
      bytes: file.bytes,
      filename: file.filename,
      allowedFormats,
      maxFileSizeBytes: deviceLimits.maxImageFileSizeBytes,
      deviceLimits,
    });

    if (!security.accepted) {
      throw new PDFLoadError(
        (security.errorCode as ProcessingErrorCode | undefined) ?? "IMAGE_EMBED_FAILED",
        security.userMessage ?? "Image failed security validation."
      );
    }

    return [...security.warnings];
  }
}
