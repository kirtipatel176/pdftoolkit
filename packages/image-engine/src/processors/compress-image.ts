import { COMPRESSION_LIMITS, formatDecimalBytes } from "@pdftoolkit/config";
import type {
  ImageCompressSettings,
  ImageFormat,
  ImageGeneratedFile,
  ImageProcessContext,
  ImageProcessResult,
} from "../core/image-types";
import {
  ImageLoadError,
  ImageSecurityLoader,
} from "../validation/image-loader";
import {
  buildFailedResult,
  buildOutputFilename,
  finalizeImageResult,
  imageFormatToMime,
  resolveCodec,
  throwIfAborted,
  validateImageOutput,
} from "./shared";

const SUPPORTED_COMPRESS_INPUTS = ["jpg", "jpeg", "png", "webp"] as const;

interface CandidateOutput {
  bytes: Uint8Array;
  width: number;
  height: number;
  quality?: number;
}

export async function processCompressImage(
  ctx: ImageProcessContext,
  settings: ImageCompressSettings,
): Promise<ImageProcessResult> {
  const startedAt = Date.now();
  if (ctx.files.length === 0) {
    return buildFailedResult({
      ctx,
      startedAt,
      err: new ImageLoadError(
        "IMAGE_LOAD_FAILED",
        "Select at least one image.",
      ),
      fallbackCode: "IMAGE_COMPRESSION_FAILED",
    });
  }

  try {
    throwIfAborted(ctx.signal);
    ImageSecurityLoader.validateBatch(ctx.toolId, ctx.files, ctx.deviceLimits);

    if (
      settings.mode === "target-size" &&
      (!settings.targetSizeBytes ||
        settings.targetSizeBytes < COMPRESSION_LIMITS.minImageTargetSizeBytes ||
        settings.targetSizeBytes > COMPRESSION_LIMITS.maxTargetSizeBytes)
    ) {
      throw new ImageLoadError(
        "INVALID_TARGET_SIZE",
        `Target size must be between ${formatDecimalBytes(COMPRESSION_LIMITS.minImageTargetSizeBytes)} and ${formatDecimalBytes(COMPRESSION_LIMITS.maxTargetSizeBytes)}.`,
      );
    }

    const codec = resolveCodec(ctx);
    const warnings: string[] = [];
    const outputs: ImageGeneratedFile[] = [];
    let allTargetsAchieved = true;

    for (let i = 0; i < ctx.files.length; i++) {
      throwIfAborted(ctx.signal);
      const rawFile = ctx.files[i]!;
      ctx.onProgress?.(
        Math.round((i / ctx.files.length) * 90),
        `Compressing ${rawFile.filename}...`,
      );

      const validated = ImageSecurityLoader.validateFile(
        rawFile,
        SUPPORTED_COMPRESS_INPUTS,
        ctx.deviceLimits,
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
        let best: CandidateOutput;

        if (settings.mode === "target-size" && settings.targetSizeBytes) {
          best = await compressToTargetSize({
            codec,
            decoded,
            targetFormat,
            targetBytes: settings.targetSizeBytes,
            allowDimensionScaling: Boolean(settings.allowDimensionScaling),
            backgroundColor: settings.backgroundColor ?? "#FFFFFF",
            stripMetadata: settings.stripMetadata !== false,
            signal: ctx.signal,
          });
          if (best.bytes.length > settings.targetSizeBytes) {
            allTargetsAchieved = false;
            warnings.push(
              `${validated.filename}: closest achievable size is ${formatDecimalBytes(best.bytes.length)} (target was ${formatDecimalBytes(settings.targetSizeBytes)}).`,
            );
          }
        } else if (settings.mode === "custom-quality") {
          const quality = Math.max(10, Math.min(100, settings.quality || 80));
          const pngStrategy = settings.pngStrategy ?? "lossless";
          const pngColorCount = settings.pngColorCount ?? 256;
          const bytes = await codec.encode({
            handle: decoded,
            targetFormat,
            width: decoded.width,
            height: decoded.height,
            quality,
            pngStrategy: targetFormat === "png" ? pngStrategy : undefined,
            pngColorCount:
              targetFormat === "png" && pngStrategy === "color-reduction"
                ? pngColorCount
                : undefined,
            backgroundColor: settings.backgroundColor ?? "#FFFFFF",
            stripMetadata: settings.stripMetadata !== false,
          });
          best = {
            bytes,
            width: decoded.width,
            height: decoded.height,
            quality: targetFormat === "png" ? undefined : quality,
          };
        } else {
          // Recommended mode
          if (targetFormat === "png") {
            const losslessBytes = await codec.encode({
              handle: decoded,
              targetFormat: "png",
              width: decoded.width,
              height: decoded.height,
              pngStrategy: "lossless",
              stripMetadata: settings.stripMetadata !== false,
            });
            const quantizedBytes = await codec.encode({
              handle: decoded,
              targetFormat: "png",
              width: decoded.width,
              height: decoded.height,
              pngStrategy: "color-reduction",
              pngColorCount: 256,
              stripMetadata: settings.stripMetadata !== false,
            });
            best = {
              bytes:
                quantizedBytes.length < losslessBytes.length
                  ? quantizedBytes
                  : losslessBytes,
              width: decoded.width,
              height: decoded.height,
            };
          } else {
            const defaultQuality = targetFormat === "webp" ? 80 : 82;
            const bytes = await codec.encode({
              handle: decoded,
              targetFormat,
              width: decoded.width,
              height: decoded.height,
              quality: defaultQuality,
              backgroundColor: settings.backgroundColor ?? "#FFFFFF",
              stripMetadata: settings.stripMetadata !== false,
            });
            best = {
              bytes,
              width: decoded.width,
              height: decoded.height,
              quality: defaultQuality,
            };
          }
        }

        if (
          best.bytes.length > validated.bytes.length &&
          targetFormat === validated.format &&
          settings.mode === "recommended"
        ) {
          warnings.push(
            `${validated.filename} is already well-optimized; re-encoding produced a slightly larger file.`,
          );
        }

        const outFilename = buildOutputFilename({
          sourceFilename: validated.sanitizedFilename,
          baseFilename: settings.baseFilename,
          suffix: "compressed",
          index: i,
          total: ctx.files.length,
          format: targetFormat,
        });

        const output: ImageGeneratedFile = {
          filename: outFilename,
          bytes: best.bytes,
          mimeType: imageFormatToMime(targetFormat),
          format: targetFormat,
          width: best.width,
          height: best.height,
          originalBytes: validated.bytes.length,
          originalWidth: decoded.width,
          originalHeight: decoded.height,
          appliedQuality: best.quality,
        };
        validateImageOutput(output);
        outputs.push(output);
      } finally {
        decoded.close();
      }
    }

    ctx.onProgress?.(100, "Compression complete");
    return finalizeImageResult({
      ctx,
      startedAt,
      outputs,
      originalTotalBytes: ctx.files.reduce((s, f) => s + f.bytes.length, 0),
      warnings,
      zipArchiveName: "compressed-images.zip",
      targetSizeBytes:
        settings.mode === "target-size" ? settings.targetSizeBytes : undefined,
      targetAchieved:
        settings.mode === "target-size" ? allTargetsAchieved : undefined,
    });
  } catch (err) {
    return buildFailedResult({
      ctx,
      startedAt,
      err,
      fallbackCode: "IMAGE_COMPRESSION_FAILED",
    });
  }
}

async function compressToTargetSize(params: {
  codec: ReturnType<typeof resolveCodec>;
  decoded: Awaited<ReturnType<ReturnType<typeof resolveCodec>["decode"]>>;
  targetFormat: ImageFormat;
  targetBytes: number;
  allowDimensionScaling: boolean;
  backgroundColor: string;
  stripMetadata: boolean;
  signal?: AbortSignal;
}): Promise<CandidateOutput> {
  const { codec, decoded, targetFormat, targetBytes } = params;
  const scaleFactors = params.allowDimensionScaling
    ? [1, 0.85, 0.7, 0.55, 0.4, 0.28, 0.18]
    : [1];

  let overallSmallest: CandidateOutput | null = null;

  for (const scale of scaleFactors) {
    throwIfAborted(params.signal);
    // A thin signature can be under 32 pixels tall even at its original size.
    const width = Math.max(1, Math.round(decoded.width * scale));
    const height = Math.max(1, Math.round(decoded.height * scale));
    if (scale < 1 && width === decoded.width && height === decoded.height) {
      continue;
    }

    if (targetFormat === "png") {
      const strategies: Array<{
        strategy: "lossless" | "color-reduction";
        colors?: number;
      }> = [
        { strategy: "lossless" },
        { strategy: "color-reduction", colors: 256 },
        { strategy: "color-reduction", colors: 128 },
        { strategy: "color-reduction", colors: 64 },
        { strategy: "color-reduction", colors: 32 },
        { strategy: "color-reduction", colors: 16 },
      ];

      for (const s of strategies) {
        throwIfAborted(params.signal);
        const bytes = await codec.encode({
          handle: decoded,
          targetFormat: "png",
          width,
          height,
          pngStrategy: s.strategy,
          pngColorCount: s.colors,
          stripMetadata: params.stripMetadata,
        });
        const candidate: CandidateOutput = { bytes, width, height };
        if (!overallSmallest || bytes.length < overallSmallest.bytes.length) {
          overallSmallest = candidate;
        }
        if (bytes.length <= targetBytes) {
          return candidate;
        }
      }
      continue;
    }

    // Lossy JPG / WebP binary search on quality [12 .. 95]
    let low = 12;
    let high = 95;
    let scaleBestUnder: CandidateOutput | null = null;

    for (let iter = 0; iter < 7 && low <= high; iter++) {
      throwIfAborted(params.signal);
      const mid = Math.round((low + high) / 2);
      const bytes = await codec.encode({
        handle: decoded,
        targetFormat,
        width,
        height,
        quality: mid,
        backgroundColor: params.backgroundColor,
        stripMetadata: params.stripMetadata,
      });
      const candidate: CandidateOutput = { bytes, width, height, quality: mid };
      if (!overallSmallest || bytes.length < overallSmallest.bytes.length) {
        overallSmallest = candidate;
      }

      if (bytes.length <= targetBytes) {
        scaleBestUnder = candidate;
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }

    if (scaleBestUnder) {
      return scaleBestUnder;
    }
  }

  return (
    overallSmallest ?? {
      bytes: new Uint8Array(0),
      width: decoded.width,
      height: decoded.height,
    }
  );
}
