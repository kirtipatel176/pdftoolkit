import { PDFDocument } from "pdf-lib";
import {
  PDFLoadError,
  SecurityValidationPipeline,
} from "@pdftoolkit/security-engine";
export { PDFLoadError } from "@pdftoolkit/security-engine";
import type {
  DeviceProcessingLimits,
  PDFEncryptionInfo,
  ProcessingErrorCode,
  SupportedFormat,
} from "@pdftoolkit/types";
import type { PDFInputFile } from "./pdf-types";

export interface LoadedPdfDocument {
  file: PDFInputFile;
  doc: PDFDocument;
  pageCount: number;
  warnings: string[];
  wasEncrypted: boolean;
  decryptedBytes: Uint8Array;
  encryptionInfo?: PDFEncryptionInfo;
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
    options?: { password?: string; signal?: AbortSignal },
  ): Promise<LoadedPdfDocument> {
    const security = await SecurityValidationPipeline.validateFileBytes({
      bytes: file.bytes,
      filename: file.filename,
      allowedFormats: ["pdf"],
      maxFileSizeBytes: deviceLimits.maxPdfFileSizeBytes,
      deviceLimits,
      password: options?.password ?? file.password,
      signal: options?.signal,
    });
    const workingBytes = security.workingBytes ?? file.bytes;
    const encryption = security.pdfEncryption;
    const wasEncrypted = !!encryption?.isEncrypted;
    if (!security.accepted) {
      throw new PDFLoadError(
        (security.errorCode as ProcessingErrorCode | undefined) ??
          "PDF_LOAD_FAILED",
        security.userMessage ?? "PDF failed security validation.",
      );
    }

    const doc = await PDFDocument.load(workingBytes, {
      ignoreEncryption: false,
    }).catch(() => {
      throw new PDFLoadError(
        "PDF_LOAD_FAILED",
        `Could not load "${file.filename}". The PDF may use unsupported compression or encryption.`,
      );
    });

    const pageCount = doc.getPageCount();
    const warnings = [...security.warnings];

    return {
      file: { ...file, bytes: workingBytes },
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
    deviceLimits: DeviceProcessingLimits,
  ): string[] {
    const security = SecurityValidationPipeline.validateImageBytes({
      bytes: file.bytes,
      filename: file.filename,
      allowedFormats,
      maxFileSizeBytes: deviceLimits.maxImageFileSizeBytes,
      deviceLimits,
    });

    if (!security.accepted) {
      throw new PDFLoadError(
        (security.errorCode as ProcessingErrorCode | undefined) ??
          "IMAGE_EMBED_FAILED",
        security.userMessage ?? "Image failed security validation.",
      );
    }

    return [...security.warnings];
  }
}
