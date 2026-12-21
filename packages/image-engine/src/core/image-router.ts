import type {
  ImageCompressSettings,
  ImageConvertSettings,
  ImageCropSettings,
  ImageProcessContext,
  ImageProcessResult,
  ImageResizeSettings,
} from "./image-types";
import { processCompressImage } from "../processors/compress-image";
import { processResizeImage } from "../processors/resize-image";
import { processCropImage } from "../processors/crop-image";
import { processConvertImage } from "../processors/convert-image";

export class ImageProcessingRouter {
  static async execute(
    ctx: ImageProcessContext,
    settings: unknown,
  ): Promise<ImageProcessResult> {
    switch (ctx.toolId) {
      case "compress-image":
        return processCompressImage(ctx, settings as ImageCompressSettings);
      case "resize-image":
        if (
          (settings as ImageResizeSettings | ImageCompressSettings).mode ===
          "target-size"
        ) {
          return processCompressImage(ctx, settings as ImageCompressSettings);
        }
        return processResizeImage(ctx, settings as ImageResizeSettings);
      case "crop-image":
        return processCropImage(ctx, settings as ImageCropSettings);
      case "jpg-to-png":
      case "png-to-jpg":
      case "webp-to-jpg":
      case "webp-to-png":
      case "jpg-to-webp":
      case "png-to-webp":
        return processConvertImage(ctx, settings as ImageConvertSettings);
      default: {
        const exhaustive: never = ctx.toolId;
        throw new Error(`Unsupported image tool: ${String(exhaustive)}`);
      }
    }
  }
}
