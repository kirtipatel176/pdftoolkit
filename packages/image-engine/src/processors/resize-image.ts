import { GLOBAL_PROCESSING_LIMITS } from "@pdftoolkit/config";
import type {
  ImageFormat,
  ImageGeneratedFile,
  ImageProcessContext,
  ImageProcessResult,
  ImageResizeSettings,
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

const SUPPORTED_RESIZE_INPUTS = ["jpg", "jpeg", "png", "webp"] as const;

export function computeResizeDimensions(params: {
  sourceWidth: number;
  sourceHeight: number;
  settings: ImageResizeSettings;
  maxWidth?: number;
  maxHeight?: number;
  maxMegapixels?: number;
}): { width: number; height: number; fitMode: "stretch" | "cover" } {
  const { sourceWidth, sourceHeight, settings } = params;
  const maxW = params.maxWidth ?? GLOBAL_PROCESSING_LIMITS.maxImageWidthPx;
  const maxH = params.maxHeight ?? GLOBAL_PROCESSING_LIMITS.maxImageHeightPx;
  const maxMp = params.maxMegapixels ?? GLOBAL_PROCESSING_LIMITS.maxImageMegapixels;

  let outW = sourceWidth;
  let outH = sourceHeight;
  let fitMode: "stretch" | "cover" = "stretch";

  if (settings.mode === "percentage") {
    const pct = settings.percentage ?? 100;
    if (!Number.isFinite(pct) || pct <= 0 || pct > 1000) {
      throw new ImageLoadError(
        "INVALID_IMAGE_DIMENSIONS",
        "Resize percentage must be between 1% and 1000%."
      );
    }
    const factor = pct / 100;
    outW = Math.max(1, Math.round(sourceWidth * factor));
    outH = Math.max(1, Math.round(sourceHeight * factor));
  } else if (settings.mode === "fit") {
    const boxW = settings.width && settings.width > 0 ? settings.width : sourceWidth;
    const boxH = settings.height && settings.height > 0 ? settings.height : sourceHeight;
    const scale = Math.min(boxW / sourceWidth, boxH / sourceHeight);
    outW = Math.max(1, Math.round(sourceWidth * scale));
    outH = Math.max(1, Math.round(sourceHeight * scale));
  } else if (settings.mode === "fill") {
    const boxW = settings.width && settings.width > 0 ? settings.width : sourceWidth;
    const boxH = settings.height && settings.height > 0 ? settings.height : sourceHeight;
    outW = Math.round(boxW);
    outH = Math.round(boxH);
    fitMode = "cover";
  } else {
    // pixels mode
    const reqW = settings.width && settings.width > 0 ? Math.round(settings.width) : undefined;
    const reqH = settings.height && settings.height > 0 ? Math.round(settings.height) : undefined;
    if (!reqW && !reqH) {
      throw new ImageLoadError(
        "INVALID_IMAGE_DIMENSIONS",
        "Enter a valid width or height in pixels."
      );
    }

    if (settings.lockAspectRatio) {
      if (reqW && !reqH) {
        outW = reqW;
        outH = Math.max(1, Math.round((reqW / sourceWidth) * sourceHeight));
      } else if (reqH && !reqW) {
        outH = reqH;
        outW = Math.max(1, Math.round((reqH / sourceHeight) * sourceWidth));
      } else if (reqW && reqH) {
        outW = reqW;
        outH = Math.max(1, Math.round((reqW / sourceWidth) * sourceHeight));
      }
    } else {
      outW = reqW ?? sourceWidth;
      outH = reqH ?? sourceHeight;
    }
  }

  if (settings.preventUpscaling && (outW > sourceWidth || outH > sourceHeight)) {
    const downScale = Math.min(sourceWidth / outW, sourceHeight / outH, 1);
    outW = Math.max(1, Math.round(outW * downScale));
    outH = Math.max(1, Math.round(outH * downScale));
  }

  if (outW <= 0 || outH <= 0 || outW > maxW || outH > maxH) {
    throw new ImageLoadError(
      "INVALID_IMAGE_DIMENSIONS",
      `Output dimensions ${outW}x${outH} exceed allowed limit (${maxW}x${maxH}).`
    );
  }

  if ((outW * outH) / 1_000_000 > maxMp) {
    throw new ImageLoadError(
      "PIXEL_LIMIT_EXCEEDED",
      `Output resolution (${((outW * outH) / 1_000_000).toFixed(1)} MP) exceeds the ${maxMp} MP device limit.`
    );
  }

  return { width: outW, height: outH, fitMode };
}

export async function processResizeImage(
  ctx: ImageProcessContext,
  settings: ImageResizeSettings
): Promise<ImageProcessResult> {
  const startedAt = Date.now();
  if (ctx.files.length === 0) {
    return buildFailedResult({
      ctx,
      startedAt,
      err: new ImageLoadError("IMAGE_LOAD_FAILED", "Select at least one image."),
      fallbackCode: "IMAGE_RESIZE_FAILED",
    });
  }

  try {
    throwIfAborted(ctx.signal);
    ImageSecurityLoader.validateBatch(ctx.toolId, ctx.files, ctx.deviceLimits);
    const codec = resolveCodec(ctx);
    const warnings: string[] = [];
    const outputs: ImageGeneratedFile[] = [];

    for (let i = 0; i < ctx.files.length; i++) {
      throwIfAborted(ctx.signal);
      const rawFile = ctx.files[i]!;
      ctx.onProgress?.(
        Math.round(((i + 1) / ctx.files.length) * 90),
        `Resizing ${rawFile.filename}...`
      );

      const validated = ImageSecurityLoader.validateFile(
        rawFile,
        SUPPORTED_RESIZE_INPUTS,
        ctx.deviceLimits
      );
      warnings.push(...validated.warnings);

      const targetFormat: ImageFormat =
        settings.outputFormat && settings.outputFormat !== "original"
          ? settings.outputFormat
          : validated.format;

      const decoded = await codec.decode(validated.bytes, validated.format, {
        orientation: validated.exifOrientation,
        hasAlpha: validated.hasTransparency,
        isAnimated: validated.isAnimated,
      });

      try {
        const { width, height, fitMode } = computeResizeDimensions({
          sourceWidth: decoded.width,
          sourceHeight: decoded.height,
          settings,
          maxMegapixels: ctx.deviceLimits.maxImageMegapixels,
        });

        if (width > decoded.width || height > decoded.height) {
          warnings.push(
            `${validated.filename}: enlarging an image beyond ${decoded.width}×${decoded.height} does not restore lost detail.`
          );
        }

        const bytes = await codec.encode({
          handle: decoded,
          targetFormat,
          width,
          height,
          fitMode,
          quality: settings.quality ?? 90,
          backgroundColor: settings.backgroundColor ?? "#FFFFFF",
          stripMetadata: settings.stripMetadata !== false,
        });

        const outFilename = buildOutputFilename({
          sourceFilename: validated.sanitizedFilename,
          baseFilename: settings.baseFilename,
          suffix: `${width}x${height}`,
          index: i,
          total: ctx.files.length,
          format: targetFormat,
        });

        const output: ImageGeneratedFile = {
          filename: outFilename,
          bytes,
          mimeType: imageFormatToMime(targetFormat),
          format: targetFormat,
          width,
          height,
          originalBytes: validated.bytes.length,
          originalWidth: decoded.width,
          originalHeight: decoded.height,
        };
        validateImageOutput(output);
        outputs.push(output);
      } finally {
        decoded.close();
      }
    }

    ctx.onProgress?.(100, "Resize complete");
    return finalizeImageResult({
      ctx,
      startedAt,
      outputs,
      originalTotalBytes: ctx.files.reduce((s, f) => s + f.bytes.length, 0),
      warnings,
      zipArchiveName: "resized-images.zip",
    });
  } catch (err) {
    return buildFailedResult({
      ctx,
      startedAt,
      err,
      fallbackCode: "IMAGE_RESIZE_FAILED",
    });
  }
}
