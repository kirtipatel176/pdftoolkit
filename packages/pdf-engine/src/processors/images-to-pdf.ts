import { PDFDocument, PageSizes, degrees, rgb } from "pdf-lib";
import { FilenameSanitizer } from "@pdftoolkit/validation-engine";
import { PDFDocumentLoader, PDFLoadError } from "../core/pdf-loader";
import type {
  ImagesToPdfSettings,
  MarginPreset,
  PDFProcessContext,
  PDFProcessResult,
  PageSizePreset,
} from "../core/pdf-types";
import { validateGeneratedOutput } from "../validation/pdf-output-validator";

/**
 * Extracts EXIF Orientation (1-8) from a JPEG APP1 header without external dependencies.
 */
export function extractJpegExifOrientation(bytes: Uint8Array): number {
  if (bytes.length < 12 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return 1;
  let offset = 2;
  while (offset + 4 < bytes.length) {
    if (bytes[offset] !== 0xff) break;
    const marker = bytes[offset + 1]!;
    offset += 2;
    if (marker === 0xda || marker === 0xd9) break;
    const segLen = ((bytes[offset] ?? 0) << 8) | (bytes[offset + 1] ?? 0);
    if (segLen < 2 || offset + segLen > bytes.length) break;

    if (
      marker === 0xe1 &&
      segLen >= 16 &&
      bytes[offset + 2] === 0x45 && // E
      bytes[offset + 3] === 0x78 && // x
      bytes[offset + 4] === 0x69 && // i
      bytes[offset + 5] === 0x66 && // f
      bytes[offset + 6] === 0x00 &&
      bytes[offset + 7] === 0x00
    ) {
      const tiffStart = offset + 8;
      const little =
        bytes[tiffStart] === 0x49 && bytes[tiffStart + 1] === 0x49;
      const read16 = (pos: number) =>
        little
          ? (bytes[pos] ?? 0) | ((bytes[pos + 1] ?? 0) << 8)
          : ((bytes[pos] ?? 0) << 8) | (bytes[pos + 1] ?? 0);
      const read32 = (pos: number) =>
        little
          ? (bytes[pos] ?? 0) |
            ((bytes[pos + 1] ?? 0) << 8) |
            ((bytes[pos + 2] ?? 0) << 16) |
            ((bytes[pos + 3] ?? 0) << 24)
          : ((bytes[pos] ?? 0) << 24) |
            ((bytes[pos + 1] ?? 0) << 16) |
            ((bytes[pos + 2] ?? 0) << 8) |
            (bytes[pos + 3] ?? 0);

      const ifdOffset = read32(tiffStart + 4);
      const ifdPos = tiffStart + ifdOffset;
      if (ifdPos + 2 <= offset + segLen) {
        const count = read16(ifdPos);
        for (let i = 0; i < count; i++) {
          const entryPos = ifdPos + 2 + i * 12;
          if (entryPos + 12 > offset + segLen) break;
          if (read16(entryPos) === 0x0112) {
            const val = read16(entryPos + 8);
            return val >= 1 && val <= 8 ? val : 1;
          }
        }
      }
      break;
    }
    offset += segLen;
  }
  return 1;
}

const PAGE_SIZE_MAP: Record<Exclude<PageSizePreset, "Fit">, [number, number]> = {
  A3: PageSizes.A3,
  A4: PageSizes.A4,
  A5: PageSizes.A5,
  Letter: PageSizes.Letter,
  Legal: PageSizes.Legal,
};

function resolveMarginPt(preset: MarginPreset, custom?: number): number {
  switch (preset) {
    case "none":
      return 0;
    case "small":
      return 18;
    case "medium":
      return 36;
    case "large":
      return 54;
    case "custom":
      return Math.min(144, Math.max(0, custom ?? 24));
  }
}

export async function processImagesToPdf(
  ctx: PDFProcessContext,
  settings: ImagesToPdfSettings,
  imageKind: "jpg" | "png"
): Promise<PDFProcessResult> {
  const startedAt = Date.now();
  const originalTotalBytes = ctx.files.reduce((s, f) => s + f.bytes.length, 0);
  const warnings: string[] = [];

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
      warnings,
      errorCode: "IMAGE_EMBED_FAILED",
      errorMessage: `Select at least one ${imageKind.toUpperCase()} image.`,
    };
  }

  try {
    const pdfDoc = await PDFDocument.create();
    const margin = resolveMarginPt(
      settings.marginPreset,
      settings.customMarginPt
    );

    for (let i = 0; i < ctx.files.length; i++) {
      if (ctx.signal?.aborted) {
        throw new PDFLoadError("PROCESSING_CANCELLED", "Conversion cancelled.");
      }

      const file = ctx.files[i]!;
      ctx.onProgress?.(
        Math.round(((i + 1) / ctx.files.length) * 85),
        `Embedding ${file.filename}...`
      );

      const fileWarnings = PDFDocumentLoader.validateImageInput(
        file,
        imageKind === "jpg" ? ["jpg", "jpeg"] : ["png"],
        ctx.deviceLimits
      );
      warnings.push(...fileWarnings);

      const embedded =
        imageKind === "jpg"
          ? await pdfDoc.embedJpg(file.bytes)
          : await pdfDoc.embedPng(file.bytes);

      const exifOrientation =
        imageKind === "jpg" ? extractJpegExifOrientation(file.bytes) : 1;
      const swapDims = exifOrientation >= 5 && exifOrientation <= 8;
      const imgW = swapDims ? embedded.height : embedded.width;
      const imgH = swapDims ? embedded.width : embedded.height;

      let pageW: number;
      let pageH: number;

      if (settings.pageSize === "Fit") {
        pageW = imgW + margin * 2;
        pageH = imgH + margin * 2;
      } else {
        const [baseW, baseH] = PAGE_SIZE_MAP[settings.pageSize];
        const isLandscape =
          settings.orientation === "landscape" ||
          (settings.orientation === "auto" && imgW > imgH);
        pageW = isLandscape ? Math.max(baseW, baseH) : Math.min(baseW, baseH);
        pageH = isLandscape ? Math.min(baseW, baseH) : Math.max(baseW, baseH);
      }

      const page = pdfDoc.addPage([pageW, pageH]);

      if (settings.backgroundColorHex && /^#[0-9a-fA-F]{6}$/.test(settings.backgroundColorHex)) {
        const clean = settings.backgroundColorHex.slice(1);
        page.drawRectangle({
          x: 0,
          y: 0,
          width: pageW,
          height: pageH,
          color: rgb(
            parseInt(clean.slice(0, 2), 16) / 255,
            parseInt(clean.slice(2, 4), 16) / 255,
            parseInt(clean.slice(4, 6), 16) / 255
          ),
        });
      }

      const availW = Math.max(1, pageW - margin * 2);
      const availH = Math.max(1, pageH - margin * 2);

      let drawW: number;
      let drawH: number;

      if (settings.fitMode === "actual") {
        drawW = Math.min(imgW, availW);
        drawH = Math.min(imgH, availH);
      } else if (settings.fitMode === "cover") {
        const scale = Math.max(availW / imgW, availH / imgH);
        drawW = imgW * scale;
        drawH = imgH * scale;
      } else {
        const scale = Math.min(availW / imgW, availH / imgH);
        drawW = imgW * scale;
        drawH = imgH * scale;
      }

      const cx = (pageW - drawW) / 2;
      const cy = (pageH - drawH) / 2;

      if (exifOrientation === 3 || exifOrientation === 4) {
        page.drawImage(embedded, {
          x: cx + drawW,
          y: cy + drawH,
          width: drawW,
          height: drawH,
          rotate: degrees(180),
        });
      } else if (exifOrientation === 6 || exifOrientation === 5) {
        // 90° CW in EXIF = -90° (270°) in PDF coordinates
        page.drawImage(embedded, {
          x: cx,
          y: cy + drawH,
          width: drawH,
          height: drawW,
          rotate: degrees(-90),
        });
      } else if (exifOrientation === 8 || exifOrientation === 7) {
        // 90° CCW in EXIF = +90° in PDF coordinates
        page.drawImage(embedded, {
          x: cx + drawW,
          y: cy,
          width: drawH,
          height: drawW,
          rotate: degrees(90),
        });
      } else {
        page.drawImage(embedded, { x: cx, y: cy, width: drawW, height: drawH });
      }
    }

    const outBytes = await pdfDoc.save();
    const outName = FilenameSanitizer.sanitize(
      settings.outputFilename || `images-to-pdf.pdf`,
      "pdf"
    );

    const output = {
      filename: outName,
      bytes: outBytes,
      mimeType: "application/pdf",
      format: "pdf" as const,
      pageCount: pdfDoc.getPageCount(),
    };

    const check = await validateGeneratedOutput(output, ctx.files.length);
    if (!check.valid) {
      throw new PDFLoadError(
        "OUTPUT_VALIDATION_FAILED",
        check.reason ?? "Generated PDF failed validation."
      );
    }

    return {
      jobId: ctx.jobId,
      toolId: ctx.toolId,
      success: true,
      outputs: [output],
      originalTotalBytes,
      generatedTotalBytes: outBytes.length,
      inputPageCount: ctx.files.length,
      outputPageCount: pdfDoc.getPageCount(),
      durationMs: Date.now() - startedAt,
      warnings: [...new Set(warnings)],
    };
  } catch (err) {
    const code =
      err instanceof PDFLoadError ? err.code : ("IMAGE_EMBED_FAILED" as const);
    return {
      jobId: ctx.jobId,
      toolId: ctx.toolId,
      success: false,
      outputs: [],
      originalTotalBytes,
      generatedTotalBytes: 0,
      inputPageCount: ctx.files.length,
      outputPageCount: 0,
      durationMs: Date.now() - startedAt,
      warnings: [...new Set(warnings)],
      errorCode: code,
      errorMessage:
        err instanceof Error ? err.message : "Failed to convert images to PDF.",
    };
  }
}
