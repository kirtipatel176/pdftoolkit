import { FilenameSanitizer } from "@pdftoolkit/validation-engine";
import { PDFLoadError } from "../core/pdf-loader";
import type {
  PDFProcessContext,
  PDFProcessResult,
  ProtectPdfSettings,
} from "../core/pdf-types";
import { PDFEncryptionEngine } from "../encryption/encryption-engine";

export async function processProtectPdf(
  ctx: PDFProcessContext,
  settings: ProtectPdfSettings
): Promise<PDFProcessResult> {
  const startedAt = Date.now();
  const file = ctx.files[0];

  if (!file) {
    return {
      jobId: ctx.jobId,
      toolId: ctx.toolId,
      success: false,
      outputs: [],
      originalTotalBytes: 0,
      generatedTotalBytes: 0,
      inputPageCount: 0,
      outputPageCount: 0,
      durationMs: Date.now() - startedAt,
      warnings: [],
      errorCode: "PDF_ENCRYPTION_FAILED",
      errorMessage: "Select a PDF file to protect.",
    };
  }

  try {
    ctx.onProgress?.(20, "Validating document and password policy...");
    const res = await PDFEncryptionEngine.encryptPdf({
      bytes: file.bytes,
      filename: file.filename,
      userPassword: settings.userPassword,
      confirmPassword: settings.confirmPassword,
      ownerPassword: settings.ownerPassword,
      existingPassword: settings.existingPassword ?? file.password,
      permissions: settings.permissions,
      cleartextMetadata: settings.cleartextMetadata,
      deviceLimits: ctx.deviceLimits,
      signal: ctx.signal,
    });

    ctx.onProgress?.(95, "Verifying AES-256 encryption...");
    const outName = FilenameSanitizer.sanitize(
      settings.outputFilename ||
        file.filename.replace(/\.pdf$/i, "") + "-protected.pdf",
      "pdf"
    );

    return {
      jobId: ctx.jobId,
      toolId: ctx.toolId,
      success: true,
      outputs: [
        {
          filename: outName,
          bytes: res.encryptedBytes,
          mimeType: "application/pdf",
          format: "pdf",
          pageCount: res.pageCount,
        },
      ],
      originalTotalBytes: file.bytes.length,
      generatedTotalBytes: res.encryptedBytes.length,
      inputPageCount: res.pageCount,
      outputPageCount: res.pageCount,
      durationMs: Date.now() - startedAt,
      warnings: res.warnings,
      encryptionApplied: true,
      encryptionAlgorithm: res.algorithm,
    };
  } catch (err) {
    const code =
      err instanceof PDFLoadError ? err.code : ("PDF_ENCRYPTION_FAILED" as const);
    return {
      jobId: ctx.jobId,
      toolId: ctx.toolId,
      success: false,
      outputs: [],
      originalTotalBytes: file.bytes.length,
      generatedTotalBytes: 0,
      inputPageCount: 0,
      outputPageCount: 0,
      durationMs: Date.now() - startedAt,
      warnings: [],
      errorCode: code,
      errorMessage:
        err instanceof Error ? err.message : "Failed to encrypt PDF.",
    };
  }
}
