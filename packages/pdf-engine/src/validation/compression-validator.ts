import { COMPRESSION_LIMITS } from "@pdftoolkit/config";
import type { PdfCompressionSettings } from "../compression/compression-types";

export function validateCompressionSettings(
  settings: PdfCompressionSettings
): { valid: boolean; reason?: string } {
  if (settings.mode === "custom-target-size") {
    const target = settings.targetSizeBytes ?? COMPRESSION_LIMITS.defaultTargetSizeBytes;
    if (
      !Number.isFinite(target) ||
      target < COMPRESSION_LIMITS.minTargetSizeBytes ||
      target > COMPRESSION_LIMITS.maxTargetSizeBytes
    ) {
      return {
        valid: false,
        reason: "Target size must be between 10 KB and 20 MB.",
      };
    }
  }

  if (
    settings.imageQuality !== undefined &&
    (settings.imageQuality < 10 || settings.imageQuality > 100)
  ) {
    return {
      valid: false,
      reason: "Image quality must be between 10% and 100%.",
    };
  }

  if (
    settings.imageDpi !== undefined &&
    ![72, 96, 150, 200, 300].includes(settings.imageDpi)
  ) {
    return {
      valid: false,
      reason: "Image DPI must be 72, 96, 150, 200, or 300.",
    };
  }

  return { valid: true };
}
