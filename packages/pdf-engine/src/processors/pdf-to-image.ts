import { FilenameSanitizer } from "@pdftoolkit/validation-engine";
import { PDFDocumentLoader, PDFLoadError } from "../core/pdf-loader";
import type {
  PDFGeneratedFile,
  PDFProcessContext,
  PDFProcessResult,
  PdfToImageSettings,
} from "../core/pdf-types";
import { PDFRenderingEngine } from "../rendering/pdf-renderer";
import { parsePageRanges } from "../validation/page-range-validator";
import { validateGeneratedOutput } from "../validation/pdf-output-validator";

export async function processPdfToImage(
  ctx: PDFProcessContext,
  settings: PdfToImageSettings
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
      errorCode: "PDF_RENDER_FAILED",
      errorMessage: "Select a PDF file first.",
    };
  }

  try {
    const loaded = await PDFDocumentLoader.loadValidatedPdf(
      file,
      ctx.deviceLimits
    );
    const maxRenderPages = Math.min(50, ctx.deviceLimits.maxPdfPagesPerFile);

    let targetPages: number[];
    if (settings.pagesRangeText?.trim()) {
      const parsed = parsePageRanges(
        settings.pagesRangeText,
        loaded.pageCount,
        { allowOverlap: false, preserveOrder: true }
      );
      if (!parsed.valid) {
        throw new PDFLoadError(
          "INVALID_PAGE_RANGE",
          parsed.error ?? "Invalid page range."
        );
      }
      targetPages = parsed.pages;
    } else {
      targetPages = Array.from({ length: loaded.pageCount }, (_, i) => i + 1);
    }

    if (targetPages.length > maxRenderPages) {
      throw new PDFLoadError(
        "PAGE_LIMIT_EXCEEDED",
        `Maximum ${maxRenderPages} pages can be rendered per job on this device.`
      );
    }

    const rendered = await PDFRenderingEngine.renderPagesToImages({
      pdfBytes: loaded.decryptedBytes,
      pageNumbers: targetPages,
      dpi: settings.dpi,
      format: settings.format,
      quality: settings.quality,
      backgroundColor: settings.backgroundColor,
      signal: ctx.signal,
      onProgress: ctx.onProgress,
    });

    const baseStem = FilenameSanitizer.sanitize(
      settings.baseFilename || file.filename.replace(/\.pdf$/i, "")
    ).replace(/\.[^.]+$/, "");

    const outputs: PDFGeneratedFile[] = [];
    for (const item of rendered) {
      const padded = String(item.pageNumber).padStart(3, "0");
      const filename = FilenameSanitizer.sanitize(
        `${baseStem}-page-${padded}.${settings.format}`,
        settings.format
      );
      const output: PDFGeneratedFile = {
        filename,
        bytes: item.bytes,
        mimeType: settings.format === "jpg" ? "image/jpeg" : "image/png",
        format: settings.format,
        width: item.width,
        height: item.height,
      };
      const check = await validateGeneratedOutput(output);
      if (!check.valid) {
        throw new PDFLoadError(
          "OUTPUT_VALIDATION_FAILED",
          check.reason ?? "Rendered image failed validation."
        );
      }
      outputs.push(output);
    }

    return {
      jobId: ctx.jobId,
      toolId: ctx.toolId,
      success: true,
      outputs,
      originalTotalBytes: file.bytes.length,
      generatedTotalBytes: outputs.reduce((s, o) => s + o.bytes.length, 0),
      inputPageCount: loaded.pageCount,
      outputPageCount: outputs.length,
      durationMs: Date.now() - startedAt,
      warnings: loaded.warnings,
    };
  } catch (err) {
    const code =
      err instanceof PDFLoadError ? err.code : ("PDF_RENDER_FAILED" as const);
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
        err instanceof Error ? err.message : "Failed to render PDF pages.",
    };
  }
}
