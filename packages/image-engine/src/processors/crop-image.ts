import { GLOBAL_PROCESSING_LIMITS } from "@pdftoolkit/config";
import type {
  ImageCropSettings,
  ImageFormat,
  ImageGeneratedFile,
  ImageProcessContext,
  ImageProcessResult,
} from "../core/image-types";
import { ImageLoadError, ImageSecurityLoader } from "../validation/image-loader";
import {
  buildFailedResult,
  buildOutputFilename,
  finalizeImageResult,
  imageFormatToMime,
  resolveCodec,
  throwIfAborted,
  validateImageOutput,
} from "./shared";

const SUPPORTED_CROP_INPUTS = ["jpg", "jpeg", "png", "webp"] as const;

export function normalizeCropRegion(
  sourceWidth: number,
  sourceHeight: number,
  settings: ImageCropSettings
): { x: number; y: number; width: number; height: number; outW: number; outH: number } {
  const x = Math.round(settings.x);
  const y = Math.round(settings.y);
  const width = Math.round(settings.width);
  const height = Math.round(settings.height);

  if (
    !Number.isFinite(x) ||
    !Number.isFinite(y) ||
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width < 1 ||
    height < 1 ||
    x < 0 ||
    y < 0 ||
    x + width > sourceWidth ||
    y + height > sourceHeight
  ) {
    throw new ImageLoadError(
      "INVALID_CROP_AREA",
      `Crop rectangle (${x},${y} ${width}×${height}) must fit inside ${sourceWidth}×${sourceHeight}.`
    );
  }

  const outW =
    settings.outputWidth && settings.outputWidth > 0
      ? Math.round(settings.outputWidth)
      : width;
  const outH =
    settings.outputHeight && settings.outputHeight > 0
      ? Math.round(settings.outputHeight)
      : height;

  if (
    outW > GLOBAL_PROCESSING_LIMITS.maxImageWidthPx ||
    outH > GLOBAL_PROCESSING_LIMITS.maxImageHeightPx
  ) {
    throw new ImageLoadError(
      "INVALID_IMAGE_DIMENSIONS",
      `Output dimensions ${outW}×${outH} exceed maximum limits.`
    );
  }

  return { x, y, width, height, outW, outH };
}

export async function processCropImage(
  ctx: ImageProcessContext,
  settings: ImageCropSettings
): Promise<ImageProcessResult> {
  const startedAt = Date.now();
  const rawFile = ctx.files[0];
  if (!rawFile) {
    return buildFailedResult({
      ctx,
      startedAt,
      err: new ImageLoadError("IMAGE_LOAD_FAILED", "Select an image to crop."),
      fallbackCode: "IMAGE_CROP_FAILED",
    });
  }

  try {
    throwIfAborted(ctx.signal);
    ImageSecurityLoader.validateBatch(ctx.toolId, [rawFile], ctx.deviceLimits);
    const validated = ImageSecurityLoader.validateFile(
      rawFile,
      SUPPORTED_CROP_INPUTS,
      ctx.deviceLimits
    );
    const warnings = [...validated.warnings];

    const targetFormat: ImageFormat =
      settings.outputFormat && settings.outputFormat !== "original"
        ? settings.outputFormat
        : validated.format;

    ctx.onProgress?.(40, "Cropping image...");
    const codec = resolveCodec(ctx);
    const decoded = await codec.decode(validated.bytes, validated.format, {
      orientation: validated.exifOrientation,
      hasAlpha: validated.hasTransparency,
      isAnimated: validated.isAnimated,
    });

    try {
      const region = normalizeCropRegion(decoded.width, decoded.height, settings);

      const bytes = await codec.encode({
        handle: decoded,
        targetFormat,
        width: region.outW,
        height: region.outH,
        crop: {
          x: region.x,
          y: region.y,
          width: region.width,
          height: region.height,
        },
        quality: settings.quality ?? 92,
        backgroundColor: settings.backgroundColor ?? "#FFFFFF",
        stripMetadata: settings.stripMetadata !== false,
      });

      const outFilename = buildOutputFilename({
        sourceFilename: validated.sanitizedFilename,
        baseFilename: settings.baseFilename,
        suffix: "cropped",
        index: 0,
        total: 1,
        format: targetFormat,
      });

      const output: ImageGeneratedFile = {
        filename: outFilename,
        bytes,
        mimeType: imageFormatToMime(targetFormat),
        format: targetFormat,
        width: region.outW,
        height: region.outH,
        originalBytes: validated.bytes.length,
        originalWidth: decoded.width,
        originalHeight: decoded.height,
      };
      validateImageOutput(output);

      ctx.onProgress?.(100, "Crop complete");
      return finalizeImageResult({
        ctx,
        startedAt,
        outputs: [output],
        originalTotalBytes: validated.bytes.length,
        warnings,
        zipArchiveName: "cropped-image.zip",
      });
    } finally {
      decoded.close();
    }
  } catch (err) {
    return buildFailedResult({
      ctx,
      startedAt,
      err,
      fallbackCode: "IMAGE_CROP_FAILED",
    });
  }
}
