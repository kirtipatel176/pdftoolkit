import { COMPRESSION_LIMITS } from "@pdftoolkit/config";
import { PDFCompressionEngine } from "../compression/compression-engine";
import type {
  CompressionFileReport,
  PdfCompressionSettings,
} from "../compression/compression-types";
import { PDFLoadError } from "../core/pdf-loader";
import type {
  PDFGeneratedFile,
  PDFProcessContext,
  PDFProcessResult,
} from "../core/pdf-types";
import { validateCompressionSettings } from "../validation/compression-validator";

export async function processCompressPdf(
  ctx: PDFProcessContext,
  settings: PdfCompressionSettings
): Promise<PDFProcessResult> {
  const startedAt = Date.now();
  const originalTotalBytes = ctx.files.reduce((s, f) => s + f.bytes.length, 0);

  if (ctx.files.length === 0) {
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
      errorCode: "PDF_COMPRESSION_FAILED",
      errorMessage: "Select at least one PDF file to compress.",
    };
  }

  const maxFiles = Math.min(
    COMPRESSION_LIMITS.maxFilesPerJob,
    ctx.deviceLimits.maxFilesPerBatch
  );
  if (ctx.files.length > maxFiles) {
    return {
      jobId: ctx.jobId,
      toolId: ctx.toolId,
      success: false,
      outputs: [],
      originalTotalBytes,
      generatedTotalBytes: 0,
      inputPageCount: 0,
      outputPageCount: 0,
      durationMs: Date.now() - startedAt,
      warnings: [],
      errorCode: "FILE_COUNT_EXCEEDED",
      errorMessage: `Maximum ${maxFiles} PDF files allowed per compression job.`,
    };
  }

  const settingsCheck = validateCompressionSettings(settings);
  if (!settingsCheck.valid) {
    return {
      jobId: ctx.jobId,
      toolId: ctx.toolId,
      success: false,
      outputs: [],
      originalTotalBytes,
      generatedTotalBytes: 0,
      inputPageCount: 0,
      outputPageCount: 0,
      durationMs: Date.now() - startedAt,
      warnings: [],
      errorCode: "TARGET_SIZE_UNREACHABLE",
      errorMessage: settingsCheck.reason ?? "Invalid compression settings.",
    };
  }

  const outputs: PDFGeneratedFile[] = [];
  const reports: CompressionFileReport[] = [];
  const warnings: string[] = [];
  let inputPageCount = 0;
  let outputPageCount = 0;
  let wasInputEncrypted = false;

  try {
    for (let i = 0; i < ctx.files.length; i++) {
      if (ctx.signal?.aborted) {
        throw new PDFLoadError("PROCESSING_CANCELLED", "Compression cancelled.");
      }

      const file = ctx.files[i]!;
      const fileOverrides = settings.perFileSettings?.[file.id];
      const mergedSettings: PdfCompressionSettings = {
        ...settings,
        ...fileOverrides,
        outputFilename:
          ctx.files.length === 1
            ? fileOverrides?.outputFilename ?? settings.outputFilename
            : fileOverrides?.outputFilename ??
              `${file.filename.replace(/\.pdf$/i, "")}-compressed.pdf`,
      };

      const password =
        file.password ?? settings.passwordsByFileId?.[file.id];

      const res = await PDFCompressionEngine.compressSingleFile({
        fileId: file.id,
        filename: file.filename,
        bytes: file.bytes,
        settings: mergedSettings,
        password,
        deviceLimits: ctx.deviceLimits,
        signal: ctx.signal,
        onProgress: (pct, stage) => {
          const sliceStart = Math.round((i / ctx.files.length) * 100);
          const sliceSpan = Math.round(100 / ctx.files.length);
          const mapped =
            pct === null ? null : Math.min(99, sliceStart + Math.round((pct / 100) * sliceSpan));
          ctx.onProgress?.(mapped, stage);
        },
      });

      if (res.wasEncrypted) wasInputEncrypted = true;
      inputPageCount += res.report.originalPageCount;
      outputPageCount += res.report.outputPageCount;

      if (inputPageCount > COMPRESSION_LIMITS.maxCombinedPages) {
        throw new PDFLoadError(
          "PAGE_LIMIT_EXCEEDED",
          `Combined page count (${inputPageCount}) exceeds ${COMPRESSION_LIMITS.maxCombinedPages} pages.`
        );
      }

      outputs.push({
        filename: res.outputFilename,
        bytes: res.outputBytes,
        mimeType: "application/pdf",
        format: "pdf",
        pageCount: res.report.outputPageCount,
      });
      reports.push(res.report);
      warnings.push(...res.report.warnings);
    }

    return {
      jobId: ctx.jobId,
      toolId: ctx.toolId,
      success: true,
      outputs,
      originalTotalBytes,
      generatedTotalBytes: outputs.reduce((s, o) => s + o.bytes.length, 0),
      inputPageCount,
      outputPageCount,
      durationMs: Date.now() - startedAt,
      warnings: [...new Set(warnings)],
      compressionReports: reports,
      wasInputEncrypted,
    };
  } catch (err) {
    const code =
      err instanceof PDFLoadError ? err.code : ("PDF_COMPRESSION_FAILED" as const);
    return {
      jobId: ctx.jobId,
      toolId: ctx.toolId,
      success: false,
      outputs: [],
      originalTotalBytes,
      generatedTotalBytes: 0,
      inputPageCount,
      outputPageCount: 0,
      durationMs: Date.now() - startedAt,
      warnings: [...new Set(warnings)],
      errorCode: code,
      errorMessage:
        err instanceof Error ? err.message : "Failed to compress PDF.",
    };
  }
}
