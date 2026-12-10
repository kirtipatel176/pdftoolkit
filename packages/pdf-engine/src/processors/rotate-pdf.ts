import { degrees } from "pdf-lib";
import { FilenameSanitizer } from "@pdftoolkit/validation-engine";
import { PDFDocumentLoader, PDFLoadError } from "../core/pdf-loader";
import type {
  PDFGeneratedFile,
  PDFProcessContext,
  PDFProcessResult,
  RotatePdfSettings,
} from "../core/pdf-types";
import { validateGeneratedOutput } from "../validation/pdf-output-validator";

export function normalizeRotation(angleDeg: number): number {
  const mod = angleDeg % 360;
  return mod < 0 ? mod + 360 : mod;
}

export async function processRotatePdf(
  ctx: PDFProcessContext,
  settings: RotatePdfSettings
): Promise<PDFProcessResult> {
  const startedAt = Date.now();
  const originalTotalBytes = ctx.files.reduce((s, f) => s + f.bytes.length, 0);
  const outputs: PDFGeneratedFile[] = [];
  const warnings: string[] = [];
  let inputPageCount = 0;
  let outputPageCount = 0;

  try {
    for (let i = 0; i < ctx.files.length; i++) {
      if (ctx.signal?.aborted) {
        throw new PDFLoadError("PROCESSING_CANCELLED", "Rotation cancelled.");
      }

      const file = ctx.files[i]!;
      ctx.onProgress?.(
        Math.round(((i + 1) / ctx.files.length) * 85),
        `Rotating ${file.filename}...`
      );

      const loaded = await PDFDocumentLoader.loadValidatedPdf(
        file,
        ctx.deviceLimits
      );
      inputPageCount += loaded.pageCount;
      warnings.push(...loaded.warnings);

      const pages = loaded.doc.getPages();
      const targetSet =
        settings.targetPages && settings.targetPages.length > 0
          ? new Set(settings.targetPages)
          : null;

      pages.forEach((page, idx) => {
        const pageNum = idx + 1;
        if (!targetSet || targetSet.has(pageNum)) {
          const current = page.getRotation().angle;
          page.setRotation(degrees(normalizeRotation(current + settings.angle)));
        }
      });

      const outBytes = await loaded.doc.save();
      const baseName =
        ctx.files.length === 1 && settings.outputFilename
          ? settings.outputFilename
          : file.filename.replace(/\.pdf$/i, "") + "-rotated.pdf";
      const outName = FilenameSanitizer.sanitize(baseName, "pdf");

      const output: PDFGeneratedFile = {
        filename: outName,
        bytes: outBytes,
        mimeType: "application/pdf",
        format: "pdf",
        pageCount: loaded.pageCount,
      };

      const check = await validateGeneratedOutput(output, loaded.pageCount);
      if (!check.valid) {
        throw new PDFLoadError(
          "OUTPUT_VALIDATION_FAILED",
          check.reason ?? "Rotated PDF failed output validation."
        );
      }

      outputs.push(output);
      outputPageCount += loaded.pageCount;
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
    };
  } catch (err) {
    const code =
      err instanceof PDFLoadError ? err.code : ("PDF_ROTATION_FAILED" as const);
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
        err instanceof Error ? err.message : "Failed to rotate PDF.",
    };
  }
}
