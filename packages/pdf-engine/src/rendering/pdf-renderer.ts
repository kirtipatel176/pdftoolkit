import { GLOBAL_PROCESSING_LIMITS } from "@pdftoolkit/config";
import { PDFResourceLimitManager } from "@pdftoolkit/security-engine";
import { PDFLoadError } from "../core/pdf-loader";

export interface RenderedPageResult {
  pageNumber: number;
  width: number;
  height: number;
  bytes: Uint8Array;
}

export interface CanvasLike {
  width: number;
  height: number;
  getContext(contextId: "2d"): CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null;
}

/**
 * Renders PDF pages sequentially using pdfjs-dist with JavaScript disabled,
 * external resource fetching disabled, and pixel limits checked prior to
 * canvas allocation.
 */
export class PDFRenderingEngine {
  static async renderPagesToImages(params: {
    pdfBytes: Uint8Array;
    pageNumbers: readonly number[];
    dpi: number;
    format: "jpg" | "png";
    quality?: number;
    backgroundColor?: string;
    signal?: AbortSignal;
    onProgress?: (percent: number | null, stage: string) => void;
  }): Promise<RenderedPageResult[]> {
    if (typeof document === "undefined" && typeof OffscreenCanvas === "undefined") {
      throw new PDFLoadError(
        "PDF_RENDER_FAILED",
        "Canvas rendering is only available in browser environments."
      );
    }

    const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
    if (typeof window !== "undefined" && !pdfjs.GlobalWorkerOptions.workerSrc) {
      pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
    }

    const loadingTask = pdfjs.getDocument({
      data: params.pdfBytes.slice(),
      disableAutoFetch: true,
      disableStream: true,
      useSystemFonts: false,
      enableXfa: false,
    });

    const doc = await loadingTask.promise;
    const results: RenderedPageResult[] = [];
    const scale = params.dpi / 72;
    const totalPixelsCheck = PDFResourceLimitManager.validateRenderPixels(
      2000,
      2000,
      params.pageNumbers.length
    );
    if (!totalPixelsCheck.allowed) {
      await loadingTask.destroy();
      throw new PDFLoadError(
        "PIXEL_LIMIT_EXCEEDED",
        totalPixelsCheck.reason ?? "Render job pixel limit exceeded."
      );
    }

    try {
      for (let i = 0; i < params.pageNumbers.length; i++) {
        if (params.signal?.aborted) {
          throw new PDFLoadError("PROCESSING_CANCELLED", "Rendering cancelled.");
        }

        const pageNumber = params.pageNumbers[i]!;
        params.onProgress?.(
          Math.round(((i + 1) / params.pageNumbers.length) * 90),
          `Rendering page ${pageNumber}...`
        );

        const page = await doc.getPage(pageNumber);
        const viewport = page.getViewport({ scale });
        const width = Math.max(1, Math.floor(viewport.width));
        const height = Math.max(1, Math.floor(viewport.height));

        const pixelCheck = PDFResourceLimitManager.validateRenderPixels(
          width,
          height,
          1
        );
        if (
          !pixelCheck.allowed ||
          width > GLOBAL_PROCESSING_LIMITS.maxImageWidthPx ||
          height > GLOBAL_PROCESSING_LIMITS.maxImageHeightPx
        ) {
          throw new PDFLoadError(
            "PIXEL_LIMIT_EXCEEDED",
            `Page ${pageNumber} at ${params.dpi} DPI (${width}x${height}) exceeds pixel limits. Try a lower DPI.`
          );
        }

        let canvas: OffscreenCanvas | HTMLCanvasElement;
        if (typeof OffscreenCanvas !== "undefined") {
          canvas = new OffscreenCanvas(width, height);
        } else {
          const el = document.createElement("canvas");
          el.width = width;
          el.height = height;
          canvas = el;
        }

        const ctx = canvas.getContext("2d") as
          | CanvasRenderingContext2D
          | OffscreenCanvasRenderingContext2D
          | null;
        if (!ctx) {
          throw new PDFLoadError(
            "PDF_RENDER_FAILED",
            "Could not initialize 2D canvas context."
          );
        }

        if (params.format === "jpg" || (params.backgroundColor && params.backgroundColor !== "transparent")) {
          ctx.fillStyle = params.backgroundColor || "#FFFFFF";
          ctx.fillRect(0, 0, width, height);
        }

        await page.render({
          canvasContext: ctx as CanvasRenderingContext2D,
          viewport,
          canvas: canvas as HTMLCanvasElement,
        }).promise;

        const mimeType = params.format === "jpg" ? "image/jpeg" : "image/png";
        const quality =
          params.format === "jpg"
            ? Math.min(1, Math.max(0.1, (params.quality ?? 85) / 100))
            : undefined;

        let blob: Blob;
        if ("convertToBlob" in canvas) {
          blob = await canvas.convertToBlob({ type: mimeType, quality });
        } else {
          blob = await new Promise<Blob>((resolve, reject) => {
            (canvas as HTMLCanvasElement).toBlob(
              (b) => (b ? resolve(b) : reject(new Error("Canvas export failed"))),
              mimeType,
              quality
            );
          });
        }

        const bytes = new Uint8Array(await blob.arrayBuffer());
        results.push({ pageNumber, width, height, bytes });

        // Release canvas backing store immediately
        canvas.width = 0;
        canvas.height = 0;
        page.cleanup();
      }
    } finally {
      await loadingTask.destroy();
    }

    return results;
  }

  static async getPageCount(pdfBytes: Uint8Array): Promise<number> {
    const { PDFDocument } = await import("pdf-lib");
    const doc = await PDFDocument.load(pdfBytes, { ignoreEncryption: false });
    return doc.getPageCount();
  }

  static async renderThumbnailDataUrl(
    pdfBytes: Uint8Array,
    pageNumber: number,
    scale = 0.3
  ): Promise<string | null> {
    if (typeof document === "undefined") return null;
    const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
    if (typeof window !== "undefined") {
      pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
    }
    const task = pdfjs.getDocument({
      data: pdfBytes.slice(),
      disableAutoFetch: true,
      disableStream: true,
      useSystemFonts: false,
      enableXfa: false,
    });
    const doc = await task.promise;
    try {
      const page = await doc.getPage(pageNumber);
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.floor(viewport.width));
      canvas.height = Math.max(1, Math.floor(viewport.height));
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;
      await page.render({ canvasContext: ctx, viewport, canvas }).promise;
      const url = canvas.toDataURL("image/jpeg", 0.7);
      canvas.width = 0;
      canvas.height = 0;
      page.cleanup();
      return url;
    } finally {
      await task.destroy();
    }
  }
}
