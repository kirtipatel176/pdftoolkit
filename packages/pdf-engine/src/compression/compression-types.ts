export type CompressionMode =
  | "recommended"
  | "maximum-quality"
  | "maximum-compression"
  | "custom-target-size"
  | "advanced-manual";

export type PdfRenderDpiOption = 72 | 96 | 150 | 200 | 300;

export type PdfDocumentClassification =
  | "text-heavy"
  | "scanned"
  | "image-heavy"
  | "mixed"
  | "already-optimized"
  | "unsupported";

export interface EmbeddedImageInfo {
  objectNumber: number;
  width: number;
  height: number;
  filter: string;
  colorSpace: string;
  bitsPerComponent: number;
  encodedBytes: number;
  hasAlphaMask: boolean;
}

export interface PdfDocumentAnalysis {
  pdfVersion: string;
  sizeBytes: number;
  pageCount: number;
  minPageWidthPt: number;
  maxPageWidthPt: number;
  minPageHeightPt: number;
  maxPageHeightPt: number;
  hasMixedPageSizes: boolean;
  isEncrypted: boolean;
  hasDigitalSignatures: boolean;
  embeddedImages: EmbeddedImageInfo[];
  totalEmbeddedImageBytes: number;
  hasTextOrVectors: boolean;
  fontCount: number;
  totalObjectsCount: number;
  hasForms: boolean;
  hasBookmarks: boolean;
  hasAttachments: boolean;
  hasObjectStreams: boolean;
  classification: PdfDocumentClassification;
  warnings: string[];
}

export interface PdfCompressionSettings {
  mode: CompressionMode;
  targetSizeBytes?: number;
  imageQuality?: number; // 10-100, default 75
  imageDpi?: PdfRenderDpiOption; // 72 | 96 | 150 | 200 | 300, default 150
  grayscale?: boolean;
  removeMetadata?: boolean;
  removeUnusedObjects?: boolean;
  deduplicateResources?: boolean;
  compressStreams?: boolean;
  downsampleImages?: boolean;
  recompressImages?: boolean;
  preserveSelectableText?: boolean;
  preserveLinksAndBookmarks?: boolean;
  removeAttachments?: boolean;
  allowRasterizeFallback?: boolean; // Explicit user consent only; default false
  maxIterations?: number; // 1-10, default 5
  outputFilename?: string;
  baseFilename?: string;
  perFileSettings?: Record<string, Partial<PdfCompressionSettings>>;
  passwordsByFileId?: Record<string, string>;
}

export interface ResolvedCompressionParams {
  imageQuality: number;
  imageDpi: PdfRenderDpiOption;
  grayscale: boolean;
  removeMetadata: boolean;
  removeUnusedObjects: boolean;
  deduplicateResources: boolean;
  compressStreams: boolean;
  downsampleImages: boolean;
  recompressImages: boolean;
  allowRasterizeFallback: boolean;
  strategyLabel: string;
}

export interface CompressionFileReport {
  fileId: string;
  filename: string;
  outputFilename: string;
  originalBytes: number;
  compressedBytes: number;
  savedBytes: number;
  reductionPercent: number;
  targetSizeBytes?: number;
  targetAchieved?: boolean;
  targetDifferenceBytes?: number;
  originalPageCount: number;
  outputPageCount: number;
  classification: PdfDocumentClassification;
  strategyUsed: string;
  iterationsRun: number;
  usedRasterFallback: boolean;
  durationMs: number;
  warnings: string[];
}
