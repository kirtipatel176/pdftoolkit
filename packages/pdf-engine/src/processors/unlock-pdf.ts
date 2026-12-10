import { PasswordAttemptManager } from "@pdftoolkit/security-engine";
import { FilenameSanitizer } from "@pdftoolkit/validation-engine";
import { PDFLoadError } from "../core/pdf-loader";
import type {
  PDFProcessContext,
  PDFProcessResult,
  UnlockPdfSettings,
} from "../core/pdf-types";
import { PDFDecryptionEngine } from "../encryption/decryption-engine";

export async function processUnlockPdf(
  ctx: PDFProcessContext,
  settings: UnlockPdfSettings,
  attemptManager?: PasswordAttemptManager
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
      errorCode: "PDF_DECRYPTION_FAILED",
      errorMessage: "Select a PDF file to unlock.",
    };
  }

  try {
    ctx.onProgress?.(25, "Inspecting encryption and unlocking PDF...");
    const res = await PDFDecryptionEngine.decryptPdf({
      bytes: file.bytes,
      filename: file.filename,
      password: settings.password || file.password || "",
      documentKey: file.id,
      attemptManager,
      deviceLimits: ctx.deviceLimits,
      signal: ctx.signal,
    });

    ctx.onProgress?.(95, "Verifying unlocked PDF...");
    const outName = FilenameSanitizer.sanitize(
      settings.outputFilename ||
        file.filename.replace(/\.pdf$/i, "") + "-unlocked.pdf",
      "pdf"
    );

    return {
      jobId: ctx.jobId,
      toolId: ctx.toolId,
      success: true,
      outputs: [
        {
          filename: outName,
          bytes: res.decryptedBytes,
          mimeType: "application/pdf",
          format: "pdf",
          pageCount: res.pageCount,
        },
      ],
      originalTotalBytes: file.bytes.length,
      generatedTotalBytes: res.decryptedBytes.length,
      inputPageCount: res.pageCount,
      outputPageCount: res.pageCount,
      durationMs: Date.now() - startedAt,
      warnings: res.warnings,
      encryptionApplied: false,
      encryptionAlgorithm: res.sourceAlgorithm,
      wasInputEncrypted: res.wasEncrypted,
    };
  } catch (err) {
    const code =
      err instanceof PDFLoadError ? err.code : ("PDF_DECRYPTION_FAILED" as const);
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
        err instanceof Error ? err.message : "Failed to unlock PDF.",
    };
  }
}
