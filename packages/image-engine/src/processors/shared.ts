import { outputSizeLimit } from "@pdftoolkit/config";
import { OutputValidationEngine } from "@pdftoolkit/security-engine";
import { FilenameSanitizer } from "@pdftoolkit/validation-engine";
import type {
  ImageCodec,
  ImageFormat,
  ImageGeneratedFile,
  ImageProcessContext,
  ImageProcessResult,
} from "../core/image-types";
import { BrowserCanvasImageCodec } from "../core/image-codec";
import { ImageLoadError } from "../validation/image-loader";
import { ImageZipBundleManager } from "../utils/zip-manager";

export function imageFormatToMime(format: ImageFormat): string {
  if (format === "jpg") return "image/jpeg";
  if (format === "webp") return "image/webp";
  return "image/png";
}

export function resolveCodec(ctx: ImageProcessContext): ImageCodec {
  return ctx.codec ?? new BrowserCanvasImageCodec();
}

export function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) {
    throw new ImageLoadError(
      "PROCESSING_CANCELLED",
      "Processing cancelled by user.",
    );
  }
}

export function buildOutputFilename(params: {
  sourceFilename: string;
  baseFilename?: string;
  suffix: string;
  index: number;
  total: number;
  format: ImageFormat;
}): string {
  const customBase = params.baseFilename?.trim();
  const stemSource = customBase
    ? params.total > 1
      ? `${customBase}-${params.index + 1}`
      : customBase
    : `${params.sourceFilename.replace(/\.[^.]+$/, "")}-${params.suffix}`;

  return FilenameSanitizer.sanitize(
    `${stemSource}.${params.format}`,
    params.format,
  );
}

export function validateImageOutput(file: ImageGeneratedFile): void {
  const format = file.format;
  const check = OutputValidationEngine.validateBinary({
    bytes: file.bytes,
    expectedFormat: format,
    expectedFilename: file.filename,
  });
  if (!check.valid) {
    throw new ImageLoadError(
      "OUTPUT_VALIDATION_FAILED",
      check.reason ?? "Generated image failed output validation.",
    );
  }
}

export function finalizeImageResult(params: {
  ctx: ImageProcessContext;
  startedAt: number;
  outputs: ImageGeneratedFile[];
  originalTotalBytes: number;
  warnings: string[];
  zipArchiveName: string;
  targetSizeBytes?: number;
  targetAchieved?: boolean;
  appliedQuality?: number;
}): ImageProcessResult {
  const { ctx, warnings } = params;
  const { outputs, zipBundle } =
    params.outputs.length > 1
      ? ImageZipBundleManager.createBatch(params.outputs, params.zipArchiveName)
      : { outputs: params.outputs, zipBundle: undefined };

  if (zipBundle) {
    validateImageOutput(zipBundle);
  }

  const cap = outputSizeLimit(ctx.deviceLimits.maxBatchSizeBytes);
  if (
    outputs.reduce((sum, output) => sum + output.bytes.length, 0) > cap ||
    (zipBundle?.bytes.length ?? 0) > cap
  ) {
    throw new ImageLoadError(
      "OUTPUT_SIZE_EXCEEDED",
      "Output exceeds the device size limit.",
    );
  }
  const firstOut = outputs[0];
  return {
    jobId: ctx.jobId,
    toolId: ctx.toolId,
    success: true,
    outputs,
    zipBundle,
    originalTotalBytes: params.originalTotalBytes,
    generatedTotalBytes: outputs.reduce((sum, o) => sum + o.bytes.length, 0),
    durationMs: Date.now() - params.startedAt,
    warnings: [...new Set(warnings)],
    targetSizeBytes: params.targetSizeBytes,
    targetAchieved: params.targetAchieved,
    appliedQuality: params.appliedQuality ?? firstOut?.appliedQuality,
    inputDimensions:
      firstOut?.originalWidth && firstOut?.originalHeight
        ? { width: firstOut.originalWidth, height: firstOut.originalHeight }
        : undefined,
    outputDimensions:
      firstOut?.width && firstOut?.height
        ? { width: firstOut.width, height: firstOut.height }
        : undefined,
  };
}

export function buildFailedResult(params: {
  ctx: ImageProcessContext;
  startedAt: number;
  err: unknown;
  fallbackCode: ImageProcessResult["errorCode"];
}): ImageProcessResult {
  const code =
    params.err instanceof ImageLoadError
      ? params.err.code
      : params.fallbackCode;
  return {
    jobId: params.ctx.jobId,
    toolId: params.ctx.toolId,
    success: false,
    outputs: [],
    originalTotalBytes: params.ctx.files.reduce(
      (s, f) => s + f.bytes.length,
      0,
    ),
    generatedTotalBytes: 0,
    durationMs: Date.now() - params.startedAt,
    warnings: [],
    errorCode: code,
    errorMessage:
      params.err instanceof Error
        ? params.err.message
        : "Image processing failed.",
  };
}
