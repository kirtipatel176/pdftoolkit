import { PDFDocument } from "pdf-lib";
import { FilenameSanitizer } from "@pdftoolkit/validation-engine";
import { PDFDocumentLoader, PDFLoadError } from "../core/pdf-loader";
import type {
  PDFGeneratedFile,
  PDFProcessContext,
  PDFProcessResult,
  SplitPdfSettings,
} from "../core/pdf-types";
import { parsePageRanges } from "../validation/page-range-validator";
import { validateGeneratedOutput } from "../validation/pdf-output-validator";

export async function processSplitPdf(
  ctx: PDFProcessContext,
  settings: SplitPdfSettings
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
      errorCode: "PDF_SPLIT_FAILED",
      errorMessage: "Select a PDF file to split.",
    };
  }

  try {
    const loaded = await PDFDocumentLoader.loadValidatedPdf(
      file,
      ctx.deviceLimits
    );
    const totalPages = loaded.pageCount;
    const baseStem = FilenameSanitizer.sanitize(
      settings.baseFilename || file.filename.replace(/\.pdf$/i, "")
    ).replace(/\.[^.]+$/, "");

    const groups: { label: string; indices: number[] }[] = [];

    if (settings.mode === "every-page") {
      for (let i = 0; i < totalPages; i++) {
        groups.push({ label: `page-${i + 1}`, indices: [i] });
      }
    } else if (settings.mode === "every-n-pages") {
      const n = Math.max(1, Math.floor(settings.everyN ?? 1));
      for (let i = 0; i < totalPages; i += n) {
        const end = Math.min(totalPages, i + n);
        const indices: number[] = [];
        for (let p = i; p < end; p++) indices.push(p);
        groups.push({ label: `pages-${i + 1}-${end}`, indices });
      }
    } else if (settings.mode === "selected-pages") {
      const selected = settings.selectedPages ?? [];
      if (selected.length === 0) {
        throw new PDFLoadError(
          "INVALID_PAGE_SELECTION",
          "Select at least one page to split."
        );
      }
      for (const p of selected) {
        if (p < 1 || p > totalPages) {
          throw new PDFLoadError(
            "INVALID_PAGE_RANGE",
            `Selected page ${p} is out of bounds (1-${totalPages}).`
          );
        }
        groups.push({ label: `page-${p}`, indices: [p - 1] });
      }
    } else {
      const parsed = parsePageRanges(settings.rangesText ?? "", totalPages, {
        allowOverlap: false,
        preserveOrder: true,
      });
      if (!parsed.valid) {
        throw new PDFLoadError(
          "INVALID_PAGE_RANGE",
          parsed.error ?? "Invalid split page ranges."
        );
      }
      for (const r of parsed.ranges) {
        const indices: number[] = [];
        for (let p = r.start; p <= r.end; p++) indices.push(p - 1);
        groups.push({ label: `pages-${r.label}`, indices });
      }
    }

    if (groups.length > 200) {
      throw new PDFLoadError(
        "PAGE_LIMIT_EXCEEDED",
        "Split output exceeds maximum 200 PDF files."
      );
    }

    const outputs: PDFGeneratedFile[] = [];
    let outputPageCount = 0;

    for (let i = 0; i < groups.length; i++) {
      if (ctx.signal?.aborted) {
        throw new PDFLoadError("PROCESSING_CANCELLED", "Split cancelled.");
      }
      const group = groups[i]!;
      ctx.onProgress?.(
        Math.round(((i + 1) / groups.length) * 90),
        `Creating ${group.label}...`
      );

      const outDoc = await PDFDocument.create();
      const copied = await outDoc.copyPages(loaded.doc, group.indices);
      for (const page of copied) outDoc.addPage(page);

      const bytes = await outDoc.save();
      const filename = FilenameSanitizer.sanitize(
        `${baseStem}-${group.label}.pdf`,
        "pdf"
      );

      const output: PDFGeneratedFile = {
        filename,
        bytes,
        mimeType: "application/pdf",
        format: "pdf",
        pageCount: outDoc.getPageCount(),
      };

      const check = await validateGeneratedOutput(output, outDoc.getPageCount());
      if (!check.valid) {
        throw new PDFLoadError(
          "OUTPUT_VALIDATION_FAILED",
          check.reason ?? "Split output failed validation."
        );
      }

      outputs.push(output);
      outputPageCount += outDoc.getPageCount();
    }

    return {
      jobId: ctx.jobId,
      toolId: ctx.toolId,
      success: true,
      outputs,
      originalTotalBytes: file.bytes.length,
      generatedTotalBytes: outputs.reduce((s, o) => s + o.bytes.length, 0),
      inputPageCount: totalPages,
      outputPageCount,
      durationMs: Date.now() - startedAt,
      warnings: loaded.warnings,
    };
  } catch (err) {
    const code =
      err instanceof PDFLoadError ? err.code : ("PDF_SPLIT_FAILED" as const);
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
        err instanceof Error ? err.message : "Failed to split PDF.",
    };
  }
}
