import { GLOBAL_PROCESSING_LIMITS } from "@pdftoolkit/config";
import { detectAlphaInRgba, stripPngAncillaryChunks } from "./exif-metadata";
import { encodeIndexedPng } from "./png-quantizer";
import type {
  DecodedImageHandle,
  ImageCodec,
  ImageEncodeParams,
  ImageFormat,
} from "./image-types";
import { ImageLoadError } from "../validation/image-loader";

function formatToMime(format: ImageFormat): string {
  if (format === "jpg") return "image/jpeg";
  if (format === "webp") return "image/webp";
  return "image/png";
}

type CanvasSurface = OffscreenCanvas | HTMLCanvasElement;
type Context2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

function createCanvas(width: number, height: number): CanvasSurface {
  const safeW = Math.max(1, Math.round(width));
  const safeH = Math.max(1, Math.round(height));
  if (typeof OffscreenCanvas !== "undefined") {
    return new OffscreenCanvas(safeW, safeH);
  }
  if (typeof document !== "undefined") {
    const el = document.createElement("canvas");
    el.width = safeW;
    el.height = safeH;
    return el;
  }
  throw new ImageLoadError(
    "IMAGE_LOAD_FAILED",
    "Browser Canvas API is unavailable in this environment.",
  );
}

function releaseCanvas(canvas: CanvasSurface): void {
  canvas.width = 0;
  canvas.height = 0;
}

async function canvasToBytes(
  canvas: CanvasSurface,
  mimeType: string,
  quality?: number,
): Promise<Uint8Array> {
  const blob =
    "convertToBlob" in canvas
      ? await canvas.convertToBlob({ type: mimeType, quality })
      : await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, mimeType, quality),
        );

  // WebKit can silently return PNG when asked for WebP. Load the local
  // encoder only on browsers without native WebP export support.
  if (mimeType === "image/webp" && blob?.type !== mimeType) {
    const ctx = canvas.getContext("2d") as Context2D | null;
    if (!ctx)
      throw new ImageLoadError(
        "IMAGE_LOAD_FAILED",
        "Cannot read image pixels.",
      );
    const { default: encode } = await import("@jsquash/webp/encode");
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
    return new Uint8Array(
      await encode(pixels, { quality: Math.round((quality ?? 0.85) * 100) }),
    );
  }
  if (!blob) throw new Error("Canvas export failed");
  return new Uint8Array(await blob.arrayBuffer());
}

class BrowserDecodedImage implements DecodedImageHandle {
  readonly width: number;
  readonly height: number;
  readonly sourceFormat: ImageFormat;
  readonly orientation: number;
  readonly hasAlpha: boolean;
  readonly isAnimated: boolean;
  readonly source: ImageBitmap | HTMLImageElement;
  private closed = false;

  constructor(params: {
    width: number;
    height: number;
    sourceFormat: ImageFormat;
    orientation: number;
    hasAlpha: boolean;
    isAnimated: boolean;
    source: ImageBitmap | HTMLImageElement;
  }) {
    this.width = params.width;
    this.height = params.height;
    this.sourceFormat = params.sourceFormat;
    this.orientation = params.orientation;
    this.hasAlpha = params.hasAlpha;
    this.isAnimated = params.isAnimated;
    this.source = params.source;
  }

  close(): void {
    if (this.closed) return;
    this.closed = true;
    if ("close" in this.source && typeof this.source.close === "function") {
      this.source.close();
    }
  }
}

/**
 * Browser-side codec backed by createImageBitmap + OffscreenCanvas (Web Worker compatible)
 * with HTMLCanvasElement + HTMLImageElement fallback.
 */
export class BrowserCanvasImageCodec implements ImageCodec {
  async decode(
    bytes: Uint8Array,
    format: ImageFormat,
    options?: {
      orientation?: number;
      hasAlpha?: boolean;
      isAnimated?: boolean;
    },
  ): Promise<DecodedImageHandle> {
    const mimeType = formatToMime(format);
    const blob = new Blob([new Uint8Array(bytes)], { type: mimeType });
    const orientation = options?.orientation ?? 1;

    if (typeof createImageBitmap === "function") {
      try {
        const bitmap = await createImageBitmap(blob, {
          imageOrientation: "from-image",
        });
        if (
          bitmap.width <= 0 ||
          bitmap.height <= 0 ||
          bitmap.width > GLOBAL_PROCESSING_LIMITS.maxImageWidthPx ||
          bitmap.height > GLOBAL_PROCESSING_LIMITS.maxImageHeightPx
        ) {
          bitmap.close();
          throw new ImageLoadError(
            "INVALID_IMAGE_DIMENSIONS",
            "Decoded image dimensions exceed allowed limits.",
          );
        }
        return new BrowserDecodedImage({
          width: bitmap.width,
          height: bitmap.height,
          sourceFormat: format,
          orientation: 1, // Already normalized by from-image
          hasAlpha: options?.hasAlpha ?? format !== "jpg",
          isAnimated: options?.isAnimated ?? false,
          source: bitmap,
        });
      } catch (err) {
        if (err instanceof ImageLoadError) throw err;
        // Fallback if createImageBitmap options are unsupported on older engines
        if (typeof Image === "undefined") {
          throw new ImageLoadError(
            "IMAGE_LOAD_FAILED",
            "Failed to decode image in browser.",
          );
        }
      }
    }

    if (typeof Image === "undefined" || typeof URL === "undefined") {
      throw new ImageLoadError(
        "IMAGE_LOAD_FAILED",
        "Image decoding is unavailable in this environment.",
      );
    }

    const url = URL.createObjectURL(blob);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error("Image decode error"));
        el.src = url;
      });
      const width = img.naturalWidth || img.width;
      const height = img.naturalHeight || img.height;
      if (
        width <= 0 ||
        height <= 0 ||
        width > GLOBAL_PROCESSING_LIMITS.maxImageWidthPx ||
        height > GLOBAL_PROCESSING_LIMITS.maxImageHeightPx
      ) {
        throw new ImageLoadError(
          "INVALID_IMAGE_DIMENSIONS",
          "Decoded image dimensions exceed allowed limits.",
        );
      }
      return new BrowserDecodedImage({
        width,
        height,
        sourceFormat: format,
        orientation,
        hasAlpha: options?.hasAlpha ?? format !== "jpg",
        isAnimated: options?.isAnimated ?? false,
        source: img,
      });
    } catch (err) {
      if (err instanceof ImageLoadError) throw err;
      throw new ImageLoadError(
        "IMAGE_LOAD_FAILED",
        "Failed to decode image file.",
      );
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  async encode(params: ImageEncodeParams): Promise<Uint8Array> {
    if (!(params.handle instanceof BrowserDecodedImage)) {
      throw new ImageLoadError(
        "IMAGE_LOAD_FAILED",
        "Invalid decoded image handle.",
      );
    }

    const src = params.handle.source;
    const crop = params.crop ?? {
      x: 0,
      y: 0,
      width: params.handle.width,
      height: params.handle.height,
    };

    const targetW = Math.max(1, Math.round(params.width));
    const targetH = Math.max(1, Math.round(params.height));

    // Apply cover-fit crop adjustment when fill mode is used
    let sx = crop.x;
    let sy = crop.y;
    let sw = crop.width;
    let sh = crop.height;
    if (params.fitMode === "cover" && sw > 0 && sh > 0) {
      const srcAspect = sw / sh;
      const dstAspect = targetW / targetH;
      if (srcAspect > dstAspect) {
        const newSw = sw * (dstAspect / srcAspect);
        sx += (sw - newSw) / 2;
        sw = newSw;
      } else if (srcAspect < dstAspect) {
        const newSh = sh * (srcAspect / dstAspect);
        sy += (sh - newSh) / 2;
        sh = newSh;
      }
    }

    // Step-down resampling for large downscales (>2x) to preserve crisp detail
    let workingCanvas = createCanvas(
      Math.max(1, Math.round(sw)),
      Math.max(1, Math.round(sh)),
    );
    const workCtx = workingCanvas.getContext("2d") as Context2D | null;
    if (!workCtx) {
      releaseCanvas(workingCanvas);
      throw new ImageLoadError(
        "IMAGE_LOAD_FAILED",
        "Failed to create 2D canvas.",
      );
    }

    workCtx.imageSmoothingEnabled = true;
    workCtx.imageSmoothingQuality = "high";
    workCtx.drawImage(
      src,
      sx,
      sy,
      sw,
      sh,
      0,
      0,
      workingCanvas.width,
      workingCanvas.height,
    );

    let curW = workingCanvas.width;
    let curH = workingCanvas.height;

    while (curW * 0.5 >= targetW && curH * 0.5 >= targetH) {
      const nextW = Math.max(targetW, Math.floor(curW * 0.5));
      const nextH = Math.max(targetH, Math.floor(curH * 0.5));
      const stepCanvas = createCanvas(nextW, nextH);
      const stepCtx = stepCanvas.getContext("2d") as Context2D | null;
      if (!stepCtx) {
        releaseCanvas(stepCanvas);
        break;
      }
      stepCtx.imageSmoothingEnabled = true;
      stepCtx.imageSmoothingQuality = "high";
      stepCtx.drawImage(workingCanvas, 0, 0, curW, curH, 0, 0, nextW, nextH);
      releaseCanvas(workingCanvas);
      workingCanvas = stepCanvas;
      curW = nextW;
      curH = nextH;
    }

    const outCanvas = createCanvas(targetW, targetH);
    try {
      const outCtx = outCanvas.getContext("2d") as Context2D | null;
      if (!outCtx) {
        throw new ImageLoadError(
          "IMAGE_LOAD_FAILED",
          "Failed to create output 2D context.",
        );
      }

      if (params.targetFormat === "jpg") {
        outCtx.fillStyle = params.backgroundColor || "#FFFFFF";
        outCtx.fillRect(0, 0, targetW, targetH);
      }

      outCtx.imageSmoothingEnabled = true;
      outCtx.imageSmoothingQuality = "high";
      outCtx.drawImage(workingCanvas, 0, 0, curW, curH, 0, 0, targetW, targetH);
      releaseCanvas(workingCanvas);

      if (
        params.targetFormat === "png" &&
        params.pngStrategy === "color-reduction"
      ) {
        const imageData = outCtx.getImageData(0, 0, targetW, targetH);
        return encodeIndexedPng(
          imageData.data,
          targetW,
          targetH,
          params.pngColorCount ?? 256,
        );
      }

      const quality =
        params.targetFormat === "png"
          ? undefined
          : Math.min(1, Math.max(0.05, (params.quality ?? 85) / 100));

      const rawBytes = await canvasToBytes(
        outCanvas,
        formatToMime(params.targetFormat),
        quality,
      );

      if (params.targetFormat === "png" && params.stripMetadata !== false) {
        return stripPngAncillaryChunks(rawBytes);
      }

      return rawBytes;
    } finally {
      releaseCanvas(workingCanvas);
      releaseCanvas(outCanvas);
    }
  }
}

export function detectRgbaHasTransparency(rgba: Uint8ClampedArray): boolean {
  return detectAlphaInRgba(rgba);
}
