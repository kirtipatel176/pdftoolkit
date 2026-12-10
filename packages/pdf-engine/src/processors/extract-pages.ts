import { PDFDocument } from "pdf-lib";
import { FilenameSanitizer } from "@pdftoolkit/validation-engine";
import { PDFDocumentLoader, PDFLoadError } from "../core/pdf-loader";
import type {
  ExtractPagesSettings,
  PDFGeneratedFile,
  PDFProcessContext,
  PDFProcessResult,
} from "../core/pdf-types";
import { validateGeneratedOutput } from "../validation/pdf-output-validator";

export async function processExtractPages(
  ctx: PDFProcessContext,
  settings: ExtractPagesSettings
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
      errorCode: "PDF_EXTRACTION_FAILED",
      errorMessage: "Select a PDF file first.",
    };
  }

  try {
    const loaded = await PDFDocumentLoader.loadValidatedPdf(
      file,
      ctx.deviceLimits,
      { signal: ctx.signal }
    );
    const pages = settings.pagesToExtract;
    if (pages.length === 0) {
      throw new PDFLoadError(
        "INVALID_PAGE_SELECTION",
        "Select at least one page to extract."
      );
    }

    for (const p of pages) {
      if (p < 1 || p > loaded.pageCount) {
        throw new PDFLoadError(
          "INVALID_PAGE_RANGE",
          `Page ${p} is out of bounds (1-${loaded.pageCount}).`
        );
      }
    }

    const baseStem = FilenameSanitizer.sanitize(
      file.filename.replace(/\.pdf$/i, "")
    ).replace(/\.[^.]+$/, "");
    const outputs: PDFGeneratedFile[] = [];

    if (settings.mode === "single-pdf") {
      const outDoc = await PDFDocument.create();
      const copied = await outDoc.copyPages(
        loaded.doc,
        pages.map((p) => p - 1)
      );
      for (const page of copied) outDoc.addPage(page);
      const outBytes = await outDoc.save();
      const output: PDFGeneratedFile = {
        filename: FilenameSanitizer.sanitize(
          settings.outputFilename || `${baseStem}-extracted.pdf`,
          "pdf"
        ),
        bytes: outBytes,
        mimeType: "application/pdf",
        format: "pdf",
        pageCount: pages.length,
      };
      const check = await validateGeneratedOutput(output, pages.length);
      if (!check.valid) {
        throw new PDFLoadError(
          "OUTPUT_VALIDATION_FAILED",
          check.reason ?? "Extracted PDF failed validation."
        );
      }
      outputs.push(output);
    } else {
      for (const p of pages) {
        if (ctx.signal?.aborted) {
          throw new PDFLoadError("PROCESSING_CANCELLED", "Page extraction cancelled.");
        }
        const outDoc = await PDFDocument.create();
        const [copied] = await outDoc.copyPages(loaded.doc, [p - 1]);
        if (copied) outDoc.addPage(copied);
        const outBytes = await outDoc.save();
        const output: PDFGeneratedFile = {
          filename: FilenameSanitizer.sanitize(
            `${baseStem}-page-${p}.pdf`,
            "pdf"
          ),
          bytes: outBytes,
          mimeType: "application/pdf",
          format: "pdf",
          pageCount: 1,
        };
        const check = await validateGeneratedOutput(output, 1);
        if (!check.valid) {
          throw new PDFLoadError(
            "OUTPUT_VALIDATION_FAILED",
            check.reason ?? "Extracted page failed validation."
          );
        }
        outputs.push(output);
      }
    }

    return {
      jobId: ctx.jobId,
      toolId: ctx.toolId,
      success: true,
      outputs,
      originalTotalBytes: file.bytes.length,
      generatedTotalBytes: outputs.reduce((s, o) => s + o.bytes.length, 0),
      inputPageCount: loaded.pageCount,
      outputPageCount: pages.length,
      durationMs: Date.now() - startedAt,
      warnings: loaded.warnings,
    };
  } catch (err) {
    const code =
      err instanceof PDFLoadError
        ? err.code
        : ("PDF_EXTRACTION_FAILED" as const);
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
        err instanceof Error ? err.message : "Failed to extract PDF pages.",
    };
  }
}
