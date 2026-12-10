import type {
  PDFProcessContext,
  PDFProcessResult,
  PdfToImageSettings,
} from "../core/pdf-types";
import { processPdfToImage } from "./pdf-to-image";

export async function processPdfToPng(
  ctx: PDFProcessContext,
  settings: Omit<PdfToImageSettings, "format" | "quality">
): Promise<PDFProcessResult> {
  return processPdfToImage(ctx, { ...settings, quality: undefined, format: "png" });
}
