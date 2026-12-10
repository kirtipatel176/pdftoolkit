import { PDFDocument, degrees } from "pdf-lib";
import { FilenameSanitizer } from "@pdftoolkit/validation-engine";
import { PDFDocumentLoader, PDFLoadError } from "../core/pdf-loader";
import type {
  OrganizePdfSettings,
  PDFProcessContext,
  PDFProcessResult,
} from "../core/pdf-types";
import { validateGeneratedOutput } from "../validation/pdf-output-validator";
import { normalizeRotation } from "./rotate-pdf";

export async function processOrganizePdf(
  ctx: PDFProcessContext,
  settings: OrganizePdfSettings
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
      errorCode: "PDF_ORGANIZATION_FAILED",
      errorMessage: "Select a PDF file first.",
    };
  }

  try {
    const loaded = await PDFDocumentLoader.loadValidatedPdf(
      file,
      ctx.deviceLimits,
      { signal: ctx.signal }
    );
    const ops = settings.operations;
    if (ops.length === 0) {
      throw new PDFLoadError(
        "EMPTY_OUTPUT_DOCUMENT",
        "Cannot save an empty PDF. Keep at least one page."
      );
    }
    if (ops.length > 300) {
      throw new PDFLoadError(
        "PAGE_LIMIT_EXCEEDED",
        "Organized PDF exceeds maximum 300 pages."
      );
    }

    const outDoc = await PDFDocument.create();
    for (const op of ops) {
      if (ctx.signal?.aborted) {
        throw new PDFLoadError("PROCESSING_CANCELLED", "Page organization cancelled.");
      }
      if (op.sourcePage < 1 || op.sourcePage > loaded.pageCount) {
        throw new PDFLoadError(
          "INVALID_PAGE_RANGE",
          `Invalid source page ${op.sourcePage}.`
        );
      }
      const [copied] = await outDoc.copyPages(loaded.doc, [op.sourcePage - 1]);
      if (copied) {
        if (op.rotationDelta !== 0) {
          const current = copied.getRotation().angle;
          copied.setRotation(
            degrees(normalizeRotation(current + op.rotationDelta))
          );
        }
        outDoc.addPage(copied);
      }
    }

    const outBytes = await outDoc.save();
    const outName = FilenameSanitizer.sanitize(
      settings.outputFilename ||
        file.filename.replace(/\.pdf$/i, "") + "-organized.pdf",
      "pdf"
    );

    const output = {
      filename: outName,
      bytes: outBytes,
      mimeType: "application/pdf",
      format: "pdf" as const,
      pageCount: ops.length,
    };

    const check = await validateGeneratedOutput(output, ops.length);
    if (!check.valid) {
      throw new PDFLoadError(
        "OUTPUT_VALIDATION_FAILED",
        check.reason ?? "Organized PDF failed validation."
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
      outputPageCount: ops.length,
      durationMs: Date.now() - startedAt,
      warnings: loaded.warnings,
    };
  } catch (err) {
    const code =
      err instanceof PDFLoadError
        ? err.code
        : ("PDF_ORGANIZATION_FAILED" as const);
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
        err instanceof Error ? err.message : "Failed to organize PDF.",
    };
  }
}
