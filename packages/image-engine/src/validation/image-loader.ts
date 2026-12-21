import type {
  DeviceProcessingLimits,
  ProcessingErrorCode,
  SupportedFormat,
} from "@pdftoolkit/types";
import { SecurityValidationPipeline } from "@pdftoolkit/security-engine";
import { BatchValidator } from "@pdftoolkit/validation-engine";
import { parseJpegExifOrientation } from "../core/exif-metadata";
import type { ImageFormat, ImageInputFile } from "../core/image-types";

export class ImageLoadError extends Error {
  readonly code: ProcessingErrorCode;

  constructor(code: ProcessingErrorCode, message: string) {
    super(message);
    this.name = "ImageLoadError";
    this.code = code;
  }
}

export interface ValidatedImageFile {
  id: string;
  filename: string;
  sanitizedFilename: string;
  bytes: Uint8Array;
  format: ImageFormat;
  width: number;
  height: number;
  megapixels: number;
  hasTransparency: boolean;
  isAnimated: boolean;
  exifOrientation: number;
  warnings: string[];
}

export class ImageSecurityLoader {
  static validateBatch(
    toolId: string,
    files: readonly ImageInputFile[],
    deviceLimits: DeviceProcessingLimits,
  ): void {
    const batchCheck = BatchValidator.validateBatch({
      toolId,
      fileSizesBytes: files.map((f) => f.bytes.length),
      deviceLimits,
    });
    if (!batchCheck.valid) {
      throw new ImageLoadError(
        (batchCheck.errorCode as ProcessingErrorCode) ?? "BATCH_LIMIT_EXCEEDED",
        batchCheck.reason ?? "Batch limit exceeded.",
      );
    }
  }

  static validateFile(
    file: ImageInputFile,
    allowedFormats: readonly SupportedFormat[],
    deviceLimits: DeviceProcessingLimits,
  ): ValidatedImageFile {
    const check = SecurityValidationPipeline.validateImageBytes({
      bytes: file.bytes,
      filename: file.filename,
      allowedFormats,
      maxFileSizeBytes: deviceLimits.maxImageFileSizeBytes,
      deviceLimits,
    });

    if (!check.accepted || !check.detectedFormat || !check.imageInfo) {
      const code =
        (check.errorCode as ProcessingErrorCode) ?? "IMAGE_LOAD_FAILED";
      throw new ImageLoadError(
        code === ("INVALID_FILE_TYPE" as ProcessingErrorCode)
          ? "UNSUPPORTED_FORMAT"
          : code === ("UNSAFE_FILE" as ProcessingErrorCode)
            ? "UNSAFE_DOCUMENT"
            : code,
        check.userMessage ?? "Unable to validate selected image.",
      );
    }

    const format = (
      check.detectedFormat === "jpeg" ? "jpg" : check.detectedFormat
    ) as ImageFormat;

    const exifOrientation =
      format === "jpg" ? parseJpegExifOrientation(file.bytes) : 1;

    return {
      id: file.id,
      filename: file.filename,
      sanitizedFilename: check.sanitizedFilename,
      bytes: file.bytes,
      format,
      width: check.imageInfo.width,
      height: check.imageInfo.height,
      megapixels: check.imageInfo.megapixels,
      hasTransparency: check.imageInfo.hasTransparency,
      isAnimated: check.imageInfo.isAnimatedOrMultiFrame,
      exifOrientation,
      warnings: [...check.warnings],
    };
  }
}
