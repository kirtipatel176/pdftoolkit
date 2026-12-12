import { GLOBAL_PROCESSING_LIMITS } from "@pdftoolkit/config";
import { PDFDocument } from "pdf-lib";
import { FilenameSanitizer } from "@pdftoolkit/validation-engine";
import { PDFDocumentLoader, PDFLoadError } from "../core/pdf-loader";
import type { PDFProcessContext, PDFProcessResult } from "../core/pdf-types";
import { parsePageRanges } from "../validation/page-range-validator";
import { validateGeneratedOutput } from "../validation/pdf-output-validator";

export interface MergePdfSettings {
  outputFilename?: string;
  /** Optional 1-based page range string keyed by input file ID. */
  perFileRanges?: Record<string, string>;
}

export async function processMergePdf(
  ctx: PDFProcessContext,
  settings: MergePdfSettings = {}
): Promise<PDFProcessResult> {
  const startedAt = Date.now();
  const warnings: string[] = [];

  if (ctx.files.length < 2) {
    return {
      jobId: ctx.jobId,
      toolId: ctx.toolId,
      success: false,
      outputs: [],
      originalTotalBytes: ctx.files.reduce((s, f) => s + f.bytes.length, 0),
      generatedTotalBytes: 0,
      inputPageCount: 0,
      outputPageCount: 0,
      durationMs: Date.now() - startedAt,
      warnings,
      errorCode: "PDF_MERGE_FAILED",
      errorMessage: "Select at least 2 PDF files to merge.",
    };
  }

  const originalTotalBytes = ctx.files.reduce((s, f) => s + f.bytes.length, 0);
  let inputPageCount = 0;
  const maxOutputPages = GLOBAL_PROCESSING_LIMITS.maxCombinedPdfPages;

  try {
    const mergedDoc = await PDFDocument.create();

    for (let idx = 0; idx < ctx.files.length; idx++) {
      if (ctx.signal?.aborted) {
        throw new PDFLoadError("PROCESSING_CANCELLED", "Merge cancelled.");
      }

      const file = ctx.files[idx]!;
      ctx.onProgress?.(
        Math.round((idx / ctx.files.length) * 80),
        `Loading ${file.filename}...`
      );

      const loaded = await PDFDocumentLoader.loadValidatedPdf(
        file,
        ctx.deviceLimits
      );
      inputPageCount += loaded.pageCount;
      warnings.push(...loaded.warnings);

      const customRange = settings.perFileRanges?.[file.id]?.trim();
      let pageIndices: number[];
      if (customRange) {
        const parsed = parsePageRanges(customRange, loaded.pageCount, {
          allowOverlap: false,
          preserveOrder: true,
        });
        if (!parsed.valid) {
          throw new PDFLoadError(
            "INVALID_PAGE_RANGE",
            `${file.filename}: ${parsed.error}`
          );
        }
        pageIndices = parsed.pages.map((p) => p - 1);
      } else {
        pageIndices = loaded.doc.getPageIndices();
      }

      if (mergedDoc.getPageCount() + pageIndices.length > maxOutputPages) {
        throw new PDFLoadError(
          "PAGE_LIMIT_EXCEEDED",
          `The merged PDF can contain up to ${maxOutputPages} pages.`
        );
      }

      const copiedPages = await mergedDoc.copyPages(loaded.doc, pageIndices);
      for (const page of copiedPages) {
        mergedDoc.addPage(page);
      }
    }

    ctx.onProgress?.(90, "Generating merged PDF...");
    const outBytes = await mergedDoc.save();
    const outName = FilenameSanitizer.sanitize(
      settings.outputFilename || "merged-document.pdf",
      "pdf"
    );

    const output = {
      filename: outName,
      bytes: outBytes,
      mimeType: "application/pdf",
      format: "pdf" as const,
      pageCount: mergedDoc.getPageCount(),
    };

    const check = await validateGeneratedOutput(output, mergedDoc.getPageCount());
    if (!check.valid) {
      throw new PDFLoadError(
        "OUTPUT_VALIDATION_FAILED",
        check.reason ?? "Merged PDF failed output validation."
      );
    }

    return {
      jobId: ctx.jobId,
      toolId: ctx.toolId,
      success: true,
      outputs: [output],
      originalTotalBytes,
      generatedTotalBytes: outBytes.length,
      inputPageCount,
      outputPageCount: mergedDoc.getPageCount(),
      durationMs: Date.now() - startedAt,
      warnings: [...new Set(warnings)],
    };
  } catch (err) {
    const code =
      err instanceof PDFLoadError ? err.code : ("PDF_MERGE_FAILED" as const);
    const message =
      err instanceof Error ? err.message : "Failed to merge PDF documents.";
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
      errorMessage: message,
    };
  }
}
