import { PDFDocument } from "pdf-lib";
import { FilenameSanitizer } from "@pdftoolkit/validation-engine";
import { PDFDocumentLoader, PDFLoadError } from "../core/pdf-loader";
import type {
  PDFProcessContext,
  PDFProcessResult,
  RemovePagesSettings,
} from "../core/pdf-types";
import { validateGeneratedOutput } from "../validation/pdf-output-validator";

export async function processRemovePages(
  ctx: PDFProcessContext,
  settings: RemovePagesSettings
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
      errorCode: "PDF_PAGE_REMOVAL_FAILED",
      errorMessage: "Select a PDF file first.",
    };
  }

  try {
    const loaded = await PDFDocumentLoader.loadValidatedPdf(
      file,
      ctx.deviceLimits,
      { signal: ctx.signal }
    );
    if (ctx.signal?.aborted) {
      throw new PDFLoadError("PROCESSING_CANCELLED", "Page removal cancelled.");
    }
    const removeSet = new Set(settings.pagesToRemove);
    if (removeSet.size === 0) {
      throw new PDFLoadError(
        "INVALID_PAGE_SELECTION",
        "Select at least one page to remove."
      );
    }

    const keepIndices: number[] = [];
    for (let i = 0; i < loaded.pageCount; i++) {
      if (!removeSet.has(i + 1)) {
        keepIndices.push(i);
      }
    }

    if (keepIndices.length === 0) {
      throw new PDFLoadError(
        "EMPTY_OUTPUT_DOCUMENT",
        "Cannot remove every page from the PDF."
      );
    }

    const outDoc = await PDFDocument.create();
    const copied = await outDoc.copyPages(loaded.doc, keepIndices);
    for (const page of copied) outDoc.addPage(page);

    const outBytes = await outDoc.save();
    const outName = FilenameSanitizer.sanitize(
      settings.outputFilename ||
        file.filename.replace(/\.pdf$/i, "") + "-removed.pdf",
      "pdf"
    );

    const output = {
      filename: outName,
      bytes: outBytes,
      mimeType: "application/pdf",
      format: "pdf" as const,
      pageCount: keepIndices.length,
    };

    const check = await validateGeneratedOutput(output, keepIndices.length);
    if (!check.valid) {
      throw new PDFLoadError(
        "OUTPUT_VALIDATION_FAILED",
        check.reason ?? "Output PDF failed validation."
      );
    }

    return {
      jobId: ctx.jobId,
      toolId: ctx.toolId,
      success: true,
      outputs: [output],
      originalTotalBytes: file.bytes.length,
      generatedTotalBytes: outBytes.length,
      inputPageCount: loaded.pageCount,
      outputPageCount: keepIndices.length,
      durationMs: Date.now() - startedAt,
      warnings: loaded.warnings,
    };
  } catch (err) {
    const code =
      err instanceof PDFLoadError
        ? err.code
        : ("PDF_PAGE_REMOVAL_FAILED" as const);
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
        err instanceof Error ? err.message : "Failed to remove PDF pages.",
    };
  }
}
