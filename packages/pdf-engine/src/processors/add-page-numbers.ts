import { StandardFonts, degrees, rgb } from "pdf-lib";
import { FilenameSanitizer } from "@pdftoolkit/validation-engine";
import { PDFDocumentLoader, PDFLoadError } from "../core/pdf-loader";
import type {
  AddPageNumbersSettings,
  PDFProcessContext,
  PDFProcessResult,
  PageNumberFormat,
} from "../core/pdf-types";
import { validateGeneratedOutput } from "../validation/pdf-output-validator";
import { normalizeRotation } from "./rotate-pdf";

function parseHexColor(hex: string) {
  const clean = hex.replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
    return rgb(0.1, 0.1, 0.1);
  }
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return rgb(r, g, b);
}

function formatNumberLabel(
  format: PageNumberFormat,
  num: number,
  total: number
): string {
  switch (format) {
    case "page-n":
      return `Page ${num}`;
    case "page-n-of-total":
      return `Page ${num} of ${total}`;
    case "n-slash-total":
      return `${num} / ${total}`;
    default:
      return `${num}`;
  }
}

export async function processAddPageNumbers(
  ctx: PDFProcessContext,
  settings: AddPageNumbersSettings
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
      errorCode: "PDF_NUMBERING_FAILED",
      errorMessage: "Select a PDF file first.",
    };
  }

  try {
    const loaded = await PDFDocumentLoader.loadValidatedPdf(
      file,
      ctx.deviceLimits
    );
    const totalPages = loaded.pageCount;
    const fromPage = Math.max(1, settings.fromPage);
    const toPage = Math.min(totalPages, settings.toPage ?? totalPages);

    if (fromPage > toPage) {
      throw new PDFLoadError(
        "INVALID_PAGE_RANGE",
        `Start page (${fromPage}) cannot exceed end page (${toPage}).`
      );
    }

    const fontEnum =
      settings.fontName === "TimesRoman"
        ? StandardFonts.TimesRoman
        : settings.fontName === "Courier"
        ? StandardFonts.Courier
        : StandardFonts.Helvetica;
    const font = await loaded.doc.embedFont(fontEnum);
    const fontSize = Math.min(72, Math.max(6, settings.fontSize));
    const color = parseHexColor(settings.colorHex);
    const pages = loaded.doc.getPages();

    for (let i = fromPage - 1; i < toPage; i++) {
      if (ctx.signal?.aborted) {
        throw new PDFLoadError("PROCESSING_CANCELLED", "Page numbering cancelled.");
      }

      const page = pages[i]!;
      const box = page.getCropBox();
      const rot = normalizeRotation(page.getRotation().angle);
      const displayNum = settings.startNumber + (i - (fromPage - 1));
      const label = formatNumberLabel(
        settings.format,
        displayNum,
        totalPages
      );
      const textWidth = font.widthOfTextAtSize(label, fontSize);

      const isTop = settings.position.startsWith("top");
      const isLeft = settings.position.endsWith("left");
      const isRight = settings.position.endsWith("right");

      const swapped = rot === 90 || rot === 270;
      const visW = swapped ? box.height : box.width;
      const visH = swapped ? box.width : box.height;

      const vx = isLeft
        ? settings.marginX
        : isRight
        ? visW - textWidth - settings.marginX
        : (visW - textWidth) / 2;
      const vy = isTop ? visH - settings.marginY - fontSize : settings.marginY;

      let x: number;
      let y: number;
      if (rot === 90) {
        x = box.x + (box.width - vy);
        y = box.y + vx;
      } else if (rot === 180) {
        x = box.x + (box.width - vx);
        y = box.y + (box.height - vy);
      } else if (rot === 270) {
        x = box.x + vy;
        y = box.y + (box.height - vx);
      } else {
        x = box.x + vx;
        y = box.y + vy;
      }

      page.drawText(label, {
        x,
        y,
        size: fontSize,
        font,
        color,
        rotate: degrees(rot),
      });
    }

    const warnings = [
      ...loaded.warnings,
      "Page numbers are drawn inside page margins; verify preview to ensure no overlap with existing headers or footers.",
    ];

    const outBytes = await loaded.doc.save();
    const outName = FilenameSanitizer.sanitize(
      settings.outputFilename ||
        file.filename.replace(/\.pdf$/i, "") + "-numbered.pdf",
      "pdf"
    );

    const output = {
      filename: outName,
      bytes: outBytes,
      mimeType: "application/pdf",
      format: "pdf" as const,
      pageCount: totalPages,
    };

    const check = await validateGeneratedOutput(output, totalPages);
    if (!check.valid) {
      throw new PDFLoadError(
        "OUTPUT_VALIDATION_FAILED",
        check.reason ?? "Numbered PDF failed validation."
      );
    }

    return {
      jobId: ctx.jobId,
      toolId: ctx.toolId,
      success: true,
      outputs: [output],
      originalTotalBytes: file.bytes.length,
      generatedTotalBytes: outBytes.length,
      inputPageCount: totalPages,
      outputPageCount: totalPages,
      durationMs: Date.now() - startedAt,
      warnings: [...new Set(warnings)],
    };
  } catch (err) {
    const code =
      err instanceof PDFLoadError ? err.code : ("PDF_NUMBERING_FAILED" as const);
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
        err instanceof Error ? err.message : "Failed to add page numbers.",
    };
  }
}
