import type {
  PDFProcessContext,
  PDFProcessResult,
  PdfToImageSettings,
} from "../core/pdf-types";
import { processPdfToImage } from "./pdf-to-image";

export async function processPdfToJpg(
  ctx: PDFProcessContext,
  settings: Omit<PdfToImageSettings, "format">
): Promise<PDFProcessResult> {
  return processPdfToImage(ctx, { ...settings, format: "jpg" });
}
