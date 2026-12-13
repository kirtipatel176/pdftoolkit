import type {
  DeviceProcessingLimits,
  ProcessingErrorCode,
} from "@pdftoolkit/types";

export type ImageToolId =
  | "compress-image"
  | "resize-image"
  | "crop-image"
  | "jpg-to-png"
  | "png-to-jpg"
  | "webp-to-jpg"
  | "webp-to-png"
  | "jpg-to-webp"
  | "png-to-webp";

export type ImageFormat = "jpg" | "png" | "webp";

export interface ImageInputFile {
  id: string;
  filename: string;
  bytes: Uint8Array;
  declaredMimeType?: string;
}

export interface ImageGeneratedFile {
  filename: string;
  bytes: Uint8Array;
  mimeType: string;
  format: ImageFormat | "zip";
  width?: number;
  height?: number;
  originalBytes?: number;
  originalWidth?: number;
  originalHeight?: number;
  appliedQuality?: number;
}

export interface ImageProcessContext {
  jobId: string;
  toolId: ImageToolId;
  files: readonly ImageInputFile[];
  deviceLimits: DeviceProcessingLimits;
  signal?: AbortSignal;
  onProgress?: (percent: number | null, stage: string) => void;
  codec?: ImageCodec;
}

export interface ImageProcessResult {
  jobId: string;
  toolId: ImageToolId;
  success: boolean;
  outputs: ImageGeneratedFile[];
  zipBundle?: ImageGeneratedFile;
  originalTotalBytes: number;
  generatedTotalBytes: number;
  durationMs: number;
  warnings: string[];
  targetSizeBytes?: number;
  targetAchieved?: boolean;
  appliedQuality?: number;
  inputDimensions?: { width: number; height: number };
  outputDimensions?: { width: number; height: number };
  errorCode?: ProcessingErrorCode;
  errorMessage?: string;
}

export type ImageCompressionMode =
  | "recommended"
  | "custom-quality"
  | "target-size";

export type PngCompressionStrategy = "lossless" | "color-reduction";

export interface ImageCompressSettings {
  mode: ImageCompressionMode;
  quality: number; // 10 - 100
  pngStrategy?: PngCompressionStrategy;
  pngColorCount?: number; // 16 - 256
  targetSizeBytes?: number;
  allowDimensionScaling?: boolean;
  outputFormat?: "original" | ImageFormat;
  stripMetadata?: boolean;
  backgroundColor?: string;
  baseFilename?: string;
}

export type ImageResizeMode = "pixels" | "percentage" | "fit" | "fill";

export interface ImageResizeSettings {
  mode: ImageResizeMode;
  width?: number;
  height?: number;
  percentage?: number;
  lockAspectRatio: boolean;
  preventUpscaling: boolean;
  outputFormat?: "original" | ImageFormat;
  quality?: number;
  backgroundColor?: string;
  stripMetadata?: boolean;
  baseFilename?: string;
}

export interface ImageCropSettings {
  x: number;
  y: number;
  width: number;
  height: number;
  outputWidth?: number;
  outputHeight?: number;
  outputFormat?: "original" | ImageFormat;
  quality?: number;
  backgroundColor?: string;
  stripMetadata?: boolean;
  baseFilename?: string;
}

export interface ImageConvertSettings {
  targetFormat: ImageFormat;
  quality: number;
  backgroundColor: string;
  maintainDimensions: boolean;
  width?: number;
  height?: number;
  lockAspectRatio?: boolean;
  stripMetadata: boolean;
  baseFilename?: string;
}

export interface DecodedImageHandle {
  readonly width: number;
  readonly height: number;
  readonly sourceFormat: ImageFormat;
  readonly orientation: number;
  readonly hasAlpha: boolean;
  readonly isAnimated: boolean;
  close(): void;
}

export interface ImageEncodeParams {
  handle: DecodedImageHandle;
  targetFormat: ImageFormat;
  width: number;
  height: number;
  crop?: { x: number; y: number; width: number; height: number };
  fitMode?: "stretch" | "cover";
  quality?: number; // 10 - 100
  backgroundColor?: string;
  pngStrategy?: PngCompressionStrategy;
  pngColorCount?: number;
  stripMetadata?: boolean;
}

export interface ImageCodec {
  decode(
    bytes: Uint8Array,
    format: ImageFormat,
    options?: { orientation?: number; hasAlpha?: boolean; isAnimated?: boolean }
  ): Promise<DecodedImageHandle>;
  encode(params: ImageEncodeParams): Promise<Uint8Array>;
}
