import type { SupportedFormat } from "@pdftoolkit/types";
import type {
  ImageConvertSettings,
  ImageFormat,
  ImageGeneratedFile,
  ImageProcessContext,
  ImageProcessResult,
  ImageToolId,
} from "../core/image-types";
import { ImageLoadError, ImageSecurityLoader } from "../validation/image-loader";
import { computeResizeDimensions } from "./resize-image";
import {
  buildFailedResult,
  buildOutputFilename,
  finalizeImageResult,
  imageFormatToMime,
  resolveCodec,
  throwIfAborted,
  validateImageOutput,
} from "./shared";

const CONVERSION_ROUTE_MAP: Partial<
  Record<
    ImageToolId,
    { allowedInputs: readonly SupportedFormat[]; defaultOutput: ImageFormat }
  >
> = {
  "jpg-to-png": { allowedInputs: ["jpg", "jpeg"], defaultOutput: "png" },
  "png-to-jpg": { allowedInputs: ["png"], defaultOutput: "jpg" },
  "webp-to-jpg": { allowedInputs: ["webp"], defaultOutput: "jpg" },
  "webp-to-png": { allowedInputs: ["webp"], defaultOutput: "png" },
  "jpg-to-webp": { allowedInputs: ["jpg", "jpeg"], defaultOutput: "webp" },
  "png-to-webp": { allowedInputs: ["png"], defaultOutput: "webp" },
};

/**
 * Shared conversion engine used across all P0 format conversion routes.
 */
export async function processConvertImage(
  ctx: ImageProcessContext,
  settings: ImageConvertSettings
): Promise<ImageProcessResult> {
  const startedAt = Date.now();
  if (ctx.files.length === 0) {
    return buildFailedResult({
      ctx,
      startedAt,
      err: new ImageLoadError("IMAGE_LOAD_FAILED", "Select at least one image."),
      fallbackCode: "IMAGE_CONVERSION_FAILED",
    });
  }

  try {
    throwIfAborted(ctx.signal);
    ImageSecurityLoader.validateBatch(ctx.toolId, ctx.files, ctx.deviceLimits);

    const routeSpec = CONVERSION_ROUTE_MAP[ctx.toolId];
    const allowedInputs = routeSpec?.allowedInputs ?? ["jpg", "jpeg", "png", "webp"];
    const targetFormat = routeSpec?.defaultOutput ?? settings.targetFormat;

    const codec = resolveCodec(ctx);
    const warnings: string[] = [];
    const outputs: ImageGeneratedFile[] = [];

    for (let i = 0; i < ctx.files.length; i++) {
      throwIfAborted(ctx.signal);
      const rawFile = ctx.files[i]!;
      ctx.onProgress?.(
        Math.round(((i + 1) / ctx.files.length) * 90),
        `Converting ${rawFile.filename} to ${targetFormat.toUpperCase()}...`
      );

      const validated = ImageSecurityLoader.validateFile(
        rawFile,
        allowedInputs,
        ctx.deviceLimits
      );
      warnings.push(...validated.warnings);

      if (validated.hasTransparency && targetFormat === "jpg") {
        warnings.push(
          `${validated.filename}: JPG does not support transparency; transparent areas were filled with ${settings.backgroundColor || "#FFFFFF"}.`
        );
      }

      const decoded = await codec.decode(validated.bytes, validated.format, {
        orientation: validated.exifOrientation,
        hasAlpha: validated.hasTransparency,
        isAnimated: validated.isAnimated,
      });

      try {
        let outW = decoded.width;
        let outH = decoded.height;
        if (!settings.maintainDimensions && (settings.width || settings.height)) {
          const dims = computeResizeDimensions({
            sourceWidth: decoded.width,
            sourceHeight: decoded.height,
            settings: {
              mode: "pixels",
              width: settings.width,
              height: settings.height,
              lockAspectRatio: settings.lockAspectRatio ?? true,
              preventUpscaling: false,
            },
            maxMegapixels: ctx.deviceLimits.maxImageMegapixels,
          });
          outW = dims.width;
          outH = dims.height;
        }

        const quality = Math.max(10, Math.min(100, settings.quality || 90));
        const bytes = await codec.encode({
          handle: decoded,
          targetFormat,
          width: outW,
          height: outH,
          quality: targetFormat === "png" ? undefined : quality,
          backgroundColor: settings.backgroundColor || "#FFFFFF",
          stripMetadata: settings.stripMetadata,
        });

        const outFilename = buildOutputFilename({
          sourceFilename: validated.sanitizedFilename,
          baseFilename: settings.baseFilename,
          suffix: `converted`,
          index: i,
          total: ctx.files.length,
          format: targetFormat,
        });

        const output: ImageGeneratedFile = {
          filename: outFilename,
          bytes,
          mimeType: imageFormatToMime(targetFormat),
          format: targetFormat,
          width: outW,
          height: outH,
          originalBytes: validated.bytes.length,
          originalWidth: decoded.width,
          originalHeight: decoded.height,
          appliedQuality: targetFormat === "png" ? undefined : quality,
        };
        validateImageOutput(output);
        outputs.push(output);
      } finally {
        decoded.close();
      }
    }

    ctx.onProgress?.(100, "Conversion complete");
    return finalizeImageResult({
      ctx,
      startedAt,
      outputs,
      originalTotalBytes: ctx.files.reduce((s, f) => s + f.bytes.length, 0),
      warnings,
      zipArchiveName: `converted-${targetFormat}-images.zip`,
    });
  } catch (err) {
    return buildFailedResult({
      ctx,
      startedAt,
      err,
      fallbackCode: "IMAGE_CONVERSION_FAILED",
    });
  }
}
