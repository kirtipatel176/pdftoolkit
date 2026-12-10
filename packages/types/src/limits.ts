export type DeviceClass = "mobile" | "tablet" | "desktop";

export interface GlobalProcessingLimits {
  maxPdfFileSizeBytes: number;
  maxImageFileSizeBytes: number;
  maxBatchSizeBytes: number;
  maxFilesPerBatch: number;
  maxPdfPagesPerFile: number;
  maxCombinedPdfPages: number;
  maxImageMegapixels: number;
  maxImageWidthPx: number;
  maxImageHeightPx: number;
  maxOutputSizeBytes: number;
  maxConcurrentJobsPerSession: number;
  maxProcessingDurationSeconds: number;
  maxTransientRetries: number;
  maxFilenameLength: number;
}

export interface DeviceProcessingLimits {
  deviceClass: DeviceClass;
  maxPdfFileSizeBytes: number;
  maxImageFileSizeBytes: number;
  maxBatchSizeBytes: number;
  maxFilesPerBatch: number;
  maxPdfPagesPerFile: number;
  maxImageMegapixels: number;
  maxProcessingDurationSeconds: number;
}

export interface CapabilityProfile {
  hardwareConcurrency?: number;
  deviceMemoryGb?: number;
  viewportWidth?: number;
  coarsePointer?: boolean;
}

export type CompressionMode =
  | "recommended"
  | "maximum-quality"
  | "maximum-compression"
  | "custom-target-size"
  | "advanced-manual";

export type SizeUnit = "KB" | "MB";

export interface PDFCompressionSettings {
  mode: CompressionMode;
  targetSizeValue?: number;
  targetSizeUnit?: SizeUnit;
  embeddedImageQuality: number; // 1-100
  dpi: number;
  grayscale: boolean;
  removeMetadata: boolean;
  preserveTextAndPageDimensions: boolean;
  outputFilename?: string;
}

export interface ImageCompressionSettings {
  mode: CompressionMode;
  targetSizeValue?: number;
  targetSizeUnit?: SizeUnit;
  quality: number; // 1-100
  width?: number;
  height?: number;
  lockAspectRatio: boolean;
  resizePercentage?: number;
  outputFormat: "jpg" | "png" | "webp";
  dpiMetadata?: number;
  preserveTransparency: boolean;
  backgroundColor: string;
  removeExifMetadata: boolean;
  outputFilename?: string;
}
