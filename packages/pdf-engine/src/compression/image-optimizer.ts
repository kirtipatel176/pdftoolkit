import { SECURITY_LIMITS, mbToBytes } from "@pdftoolkit/config";
import { zlibSync, unzlibSync } from "fflate";
import { PDFDocument, PDFName, PDFNumber, PDFRawStream } from "pdf-lib";
import { PDFLoadError } from "../core/pdf-loader";

export interface ImageOptimizeOptions {
  imageQuality: number; // 10-100
  targetDpi: number; // 72..300
  grayscale: boolean;
  downsampleImages: boolean;
  recompressImages: boolean;
  signal?: AbortSignal;
}

export interface ImageOptimizeStats {
  inspectedCount: number;
  optimizedCount: number;
  bytesBefore: number;
  bytesAfter: number;
  warnings: string[];
}

function getNumericDictEntry(stream: PDFRawStream, key: string): number {
  const val = stream.dict.get(PDFName.of(key));
  return val instanceof PDFNumber ? val.asNumber() : 0;
}

function getFilterName(stream: PDFRawStream): string {
  const f = stream.dict.get(PDFName.of("Filter"));
  return f ? f.toString() : "";
}

function getColorSpaceName(stream: PDFRawStream): string {
  const cs = stream.dict.get(PDFName.of("ColorSpace"));
  return cs ? cs.toString() : "";
}

function hasBrowserCanvasSupport(): boolean {
  return (
    typeof createImageBitmap === "function" &&
    (typeof OffscreenCanvas !== "undefined" || typeof document !== "undefined")
  );
}

async function encodeImageViaCanvas(params: {
  source: ImageBitmap | ImageData;
  targetWidth: number;
  targetHeight: number;
  grayscale: boolean;
  quality: number;
}): Promise<Uint8Array | null> {
  let canvas: OffscreenCanvas | HTMLCanvasElement;
  if (typeof OffscreenCanvas !== "undefined") {
    canvas = new OffscreenCanvas(params.targetWidth, params.targetHeight);
  } else if (typeof document !== "undefined") {
    const el = document.createElement("canvas");
    el.width = params.targetWidth;
    el.height = params.targetHeight;
    canvas = el;
  } else {
    return null;
  }

  const ctx = canvas.getContext("2d") as
    CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null;
  if (!ctx) return null;

  try {
    if (params.grayscale && "filter" in ctx) {
      ctx.filter = "grayscale(100%)";
    }
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, params.targetWidth, params.targetHeight);

    if (params.source instanceof ImageBitmap) {
      ctx.drawImage(
        params.source,
        0,
        0,
        params.targetWidth,
        params.targetHeight,
      );
    } else {
      // Draw ImageData onto a temp canvas first so scaling works cleanly
      let tmpCanvas: OffscreenCanvas | HTMLCanvasElement;
      if (typeof OffscreenCanvas !== "undefined") {
        tmpCanvas = new OffscreenCanvas(
          params.source.width,
          params.source.height,
        );
      } else {
        const el = document.createElement("canvas");
        el.width = params.source.width;
        el.height = params.source.height;
        tmpCanvas = el;
      }
      const tmpCtx = tmpCanvas.getContext("2d") as
        CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null;
      if (!tmpCtx) return null;
      tmpCtx.putImageData(params.source, 0, 0);
      ctx.drawImage(tmpCanvas, 0, 0, params.targetWidth, params.targetHeight);
      tmpCanvas.width = 0;
      tmpCanvas.height = 0;
    }

    const q = Math.min(1, Math.max(0.1, params.quality / 100));
    let blob: Blob;
    if ("convertToBlob" in canvas) {
      blob = await canvas.convertToBlob({ type: "image/jpeg", quality: q });
    } else {
      blob = await new Promise<Blob>((resolve, reject) => {
        (canvas as HTMLCanvasElement).toBlob(
          (b) =>
            b ? resolve(b) : reject(new Error("Canvas JPEG export failed")),
          "image/jpeg",
          q,
        );
      });
    }
    return new Uint8Array(await blob.arrayBuffer());
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

/**
 * Pure-TypeScript bilinear/box downsampler for raw 8-bit RGB or Grayscale pixel
 * buffers so image downsampling works deterministically in both Node and Browser.
 */
function downsampleRawPixels(
  src: Uint8Array,
  srcW: number,
  srcH: number,
  dstW: number,
  dstH: number,
  channels: 1 | 3,
  toGrayscale: boolean,
): { pixels: Uint8Array; outChannels: 1 | 3 } {
  const outChannels: 1 | 3 = toGrayscale ? 1 : channels;
  const dst = new Uint8Array(dstW * dstH * outChannels);
  const xRatio = srcW / dstW;
  const yRatio = srcH / dstH;

  for (let y = 0; y < dstH; y++) {
    const sy = Math.min(srcH - 1, Math.floor(y * yRatio));
    for (let x = 0; x < dstW; x++) {
      const sx = Math.min(srcW - 1, Math.floor(x * xRatio));
      const srcIdx = (sy * srcW + sx) * channels;
      const dstIdx = (y * dstW + x) * outChannels;

      if (outChannels === 1) {
        if (channels === 1) {
          dst[dstIdx] = src[srcIdx]!;
        } else {
          const r = src[srcIdx]!;
          const g = src[srcIdx + 1]!;
          const b = src[srcIdx + 2]!;
          dst[dstIdx] = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
        }
      } else {
        dst[dstIdx] = src[srcIdx]!;
        dst[dstIdx + 1] = src[srcIdx + 1]!;
        dst[dstIdx + 2] = src[srcIdx + 2]!;
      }
    }
  }

  return { pixels: dst, outChannels };
}

function computeTargetDimensions(
  width: number,
  height: number,
  targetDpi: number,
  downsample: boolean,
): { targetWidth: number; targetHeight: number; changed: boolean } {
  if (!downsample) {
    return { targetWidth: width, targetHeight: height, changed: false };
  }
  // Cap maximum pixel dimension proportional to target DPI (assuming standard ~8.5-11in page)
  const maxDimForDpi = Math.max(300, Math.round(11 * targetDpi));
  const longest = Math.max(width, height);
  if (longest <= maxDimForDpi) {
    return { targetWidth: width, targetHeight: height, changed: false };
  }
  const scale = maxDimForDpi / longest;
  return {
    targetWidth: Math.max(1, Math.round(width * scale)),
    targetHeight: Math.max(1, Math.round(height * scale)),
    changed: true,
  };
}

export class PDFImageOptimizer {
  /**
   * Optimizes embedded PDF image XObjects in place without rasterizing text,
   * vectors, links, or bookmarks.
   */
  static async optimizeEmbeddedImages(
    pdfBytes: Uint8Array,
    options: ImageOptimizeOptions,
  ): Promise<{ bytes: Uint8Array; stats: ImageOptimizeStats }> {
    const doc = await PDFDocument.load(pdfBytes, {
      ignoreEncryption: false,
      updateMetadata: false,
    });

    const stats: ImageOptimizeStats = {
      inspectedCount: 0,
      optimizedCount: 0,
      bytesBefore: 0,
      bytesAfter: 0,
      warnings: [],
    };

    const canUseCanvas = hasBrowserCanvasSupport();

    for (const [ref, obj] of doc.context.enumerateIndirectObjects()) {
      if (options.signal?.aborted) {
        throw new PDFLoadError(
          "PROCESSING_CANCELLED",
          "Compression cancelled.",
        );
      }

      if (!(obj instanceof PDFRawStream)) continue;
      const subtype = obj.dict.get(PDFName.of("Subtype"));
      if (subtype !== PDFName.of("Image")) continue;

      const width = getNumericDictEntry(obj, "Width");
      const height = getNumericDictEntry(obj, "Height");
      const bpc = getNumericDictEntry(obj, "BitsPerComponent") || 8;
      const filter = getFilterName(obj);
      const colorSpace = getColorSpaceName(obj);
      const hasSMask =
        obj.dict.has(PDFName.of("SMask")) || obj.dict.has(PDFName.of("Mask"));
      const origLen = obj.contents.length;

      stats.inspectedCount++;
      stats.bytesBefore += origLen;

      if (width <= 0 || height <= 0 || origLen < 512) {
        stats.bytesAfter += origLen;
        continue;
      }

      const {
        targetWidth,
        targetHeight,
        changed: dimsChanged,
      } = computeTargetDimensions(
        width,
        height,
        options.targetDpi,
        options.downsampleImages,
      );

      let replaced = false;

      // 1. JPEG (/DCTDecode) recompression & downsampling via Browser Canvas
      if (
        filter === "/DCTDecode" &&
        !hasSMask &&
        options.recompressImages &&
        canUseCanvas
      ) {
        try {
          const blob = new Blob([new Uint8Array(obj.contents)], {
            type: "image/jpeg",
          });
          const bitmap = await createImageBitmap(blob);
          try {
            const jpgBytes = await encodeImageViaCanvas({
              source: bitmap,
              targetWidth,
              targetHeight,
              grayscale: options.grayscale,
              quality: options.imageQuality,
            });
            if (
              jpgBytes &&
              (jpgBytes.length < origLen ||
                (options.grayscale && jpgBytes.length <= origLen * 1.05))
            ) {
              const newDict = obj.dict.clone(doc.context);
              newDict.set(PDFName.of("Width"), PDFNumber.of(targetWidth));
              newDict.set(PDFName.of("Height"), PDFNumber.of(targetHeight));
              newDict.set(PDFName.of("BitsPerComponent"), PDFNumber.of(8));
              newDict.set(
                PDFName.of("ColorSpace"),
                PDFName.of("/DeviceRGB".slice(1)),
              );
              newDict.set(PDFName.of("Filter"), PDFName.of("DCTDecode"));
              newDict.set(PDFName.of("Length"), PDFNumber.of(jpgBytes.length));
              doc.context.assign(ref, PDFRawStream.of(newDict, jpgBytes));
              stats.optimizedCount++;
              stats.bytesAfter += jpgBytes.length;
              replaced = true;
            }
          } finally {
            bitmap.close();
          }
        } catch {
          // Leave untouched if JPEG decoding fails (e.g. CMYK JPEG)
        }
      }

      // 2. Flate/uncompressed 8-bit RGB or Grayscale raw pixel streams
      if (
        !replaced &&
        (filter === "/FlateDecode" || filter === "") &&
        !hasSMask &&
        bpc === 8 &&
        !obj.dict.has(PDFName.of("DecodeParms")) &&
        (colorSpace === "/DeviceRGB" || colorSpace === "/DeviceGray")
      ) {
        try {
          const channels: 1 | 3 = colorSpace === "/DeviceGray" ? 1 : 3;
          const expectedBytes = width * height * channels;
          // A scan may be retained without decoding. Bound the optional pixel
          // decode by the expected layout plus one byte to detect overflow.
          if (
            !Number.isSafeInteger(expectedBytes) ||
            expectedBytes > SECURITY_LIMITS.maxDecodedStreamBytes ||
            (expectedBytes > mbToBytes(16) && expectedBytes > origLen * 500)
          ) {
            stats.bytesAfter += origLen;
            continue;
          }
          const rawPixels =
            filter === "/FlateDecode"
              ? unzlibSync(obj.contents, {
                  out: new Uint8Array(expectedBytes + 1),
                })
              : obj.contents;

          if (rawPixels.length === expectedBytes) {
            if (options.recompressImages && canUseCanvas) {
              // Convert RGB/Grayscale raw pixels -> ImageData -> JPEG via Canvas
              const rgba = new Uint8ClampedArray(width * height * 4);
              for (
                let p = 0, q = 0;
                p < rawPixels.length;
                p += channels, q += 4
              ) {
                if (channels === 1) {
                  const v = rawPixels[p]!;
                  rgba[q] = v;
                  rgba[q + 1] = v;
                  rgba[q + 2] = v;
                } else {
                  rgba[q] = rawPixels[p]!;
                  rgba[q + 1] = rawPixels[p + 1]!;
                  rgba[q + 2] = rawPixels[p + 2]!;
                }
                rgba[q + 3] = 255;
              }
              const imgData = new ImageData(rgba, width, height);
              const jpgBytes = await encodeImageViaCanvas({
                source: imgData,
                targetWidth,
                targetHeight,
                grayscale: options.grayscale,
                quality: options.imageQuality,
              });
              if (jpgBytes && jpgBytes.length < origLen) {
                const newDict = obj.dict.clone(doc.context);
                newDict.set(PDFName.of("Width"), PDFNumber.of(targetWidth));
                newDict.set(PDFName.of("Height"), PDFNumber.of(targetHeight));
                newDict.set(PDFName.of("BitsPerComponent"), PDFNumber.of(8));
                newDict.set(PDFName.of("ColorSpace"), PDFName.of("DeviceRGB"));
                newDict.set(PDFName.of("Filter"), PDFName.of("DCTDecode"));
                newDict.set(
                  PDFName.of("Length"),
                  PDFNumber.of(jpgBytes.length),
                );
                doc.context.assign(ref, PDFRawStream.of(newDict, jpgBytes));
                stats.optimizedCount++;
                stats.bytesAfter += jpgBytes.length;
                replaced = true;
              }
            }

            // Pure-TS lossless downsample + Flate level-9 fallback (works in Node & Browser)
            if (
              !replaced &&
              (dimsChanged || options.grayscale || filter === "")
            ) {
              const downsampled = downsampleRawPixels(
                rawPixels,
                width,
                height,
                targetWidth,
                targetHeight,
                channels,
                options.grayscale,
              );
              const deflated = zlibSync(downsampled.pixels, { level: 9 });
              if (deflated.length < origLen || options.grayscale) {
                const newDict = obj.dict.clone(doc.context);
                newDict.set(PDFName.of("Width"), PDFNumber.of(targetWidth));
                newDict.set(PDFName.of("Height"), PDFNumber.of(targetHeight));
                newDict.set(PDFName.of("BitsPerComponent"), PDFNumber.of(8));
                newDict.set(
                  PDFName.of("ColorSpace"),
                  PDFName.of(
                    downsampled.outChannels === 1 ? "DeviceGray" : "DeviceRGB",
                  ),
                );
                newDict.set(PDFName.of("Filter"), PDFName.of("FlateDecode"));
                newDict.set(
                  PDFName.of("Length"),
                  PDFNumber.of(deflated.length),
                );
                doc.context.assign(ref, PDFRawStream.of(newDict, deflated));
                stats.optimizedCount++;
                stats.bytesAfter += deflated.length;
                replaced = true;
              }
            }
          }
        } catch {
          // Leave stream untouched on unexpected pixel layout
        }
      }

      if (!replaced) {
        stats.bytesAfter += origLen;
      }
    }

    if (stats.optimizedCount === 0) {
      return { bytes: pdfBytes, stats };
    }

    const saved = await doc.save({
      useObjectStreams: true,
      addDefaultPage: false,
    });
    return { bytes: saved, stats };
  }
}
