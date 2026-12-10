import type { DeviceProcessingLimits, ProcessingErrorCode } from "@pdftoolkit/types";
import type { CompressionFileReport } from "../compression/compression-types";
import type { QpdfEncryptPermissions } from "../wasm/engine-adapter";

export interface PDFInputFile {
  id: string;
  filename: string;
  bytes: Uint8Array;
  /** Short-lived in-memory password for authorized encrypted PDF processing; never persisted. */
  password?: string;
}

export interface PDFGeneratedFile {
  filename: string;
  bytes: Uint8Array;
  mimeType: string;
  format: "pdf" | "jpg" | "png" | "zip";
  pageCount?: number;
  width?: number;
  height?: number;
}

export interface PDFProcessResult {
  jobId: string;
  toolId: string;
  success: boolean;
  outputs: PDFGeneratedFile[];
  zipBundle?: PDFGeneratedFile;
  originalTotalBytes: number;
  generatedTotalBytes: number;
  inputPageCount: number;
  outputPageCount: number;
  durationMs: number;
  warnings: string[];
  errorCode?: ProcessingErrorCode;
  errorMessage?: string;
  compressionReports?: CompressionFileReport[];
  encryptionApplied?: boolean;
  encryptionAlgorithm?: string;
  wasInputEncrypted?: boolean;
}

export interface PDFProcessContext {
  jobId: string;
  toolId: string;
  files: readonly PDFInputFile[];
  deviceLimits: DeviceProcessingLimits;
  signal?: AbortSignal;
  onProgress?: (percent: number | null, stage: string) => void;
  /** Optional AES-256 re-encryption password when processing an encrypted input PDF. */
  reprotectPassword?: string;
}

export interface ProtectPdfSettings {
  userPassword: string;
  confirmPassword: string;
  ownerPassword?: string;
  existingPassword?: string;
  permissions?: QpdfEncryptPermissions;
  cleartextMetadata?: boolean;
  outputFilename?: string;
}

export interface UnlockPdfSettings {
  password: string;
  confirmAuthorized?: boolean;
  outputFilename?: string;
}

export type SplitMode =
  | "custom-ranges"
  | "every-n-pages"
  | "every-page"
  | "selected-pages";

export interface SplitPdfSettings {
  mode: SplitMode;
  rangesText?: string;
  everyN?: number;
  selectedPages?: number[];
  baseFilename?: string;
}

export type RotateAngle = 90 | -90 | 180;

export interface RotatePdfSettings {
  angle: RotateAngle;
  targetPages?: number[]; // empty/undefined = all pages
  outputFilename?: string;
}

export interface RemovePagesSettings {
  pagesToRemove: number[];
  outputFilename?: string;
}

export interface ExtractPagesSettings {
  pagesToExtract: number[];
  mode: "single-pdf" | "separate-pdfs";
  outputFilename?: string;
}

export interface OrganizePageOp {
  /** 1-based original page number */
  sourcePage: number;
  /** Additional rotation in degrees (0, 90, 180, 270) */
  rotationDelta: number;
}

export interface OrganizePdfSettings {
  operations: OrganizePageOp[];
  outputFilename?: string;
}

export type PageNumberPosition =
  | "top-left"
  | "top-center"
  | "top-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";

export type PageNumberFormat = "n" | "page-n" | "page-n-of-total" | "n-slash-total";

export interface AddPageNumbersSettings {
  startNumber: number;
  fromPage: number;
  toPage?: number;
  format: PageNumberFormat;
  fontName: "Helvetica" | "TimesRoman" | "Courier";
  fontSize: number;
  colorHex: string;
  marginX: number;
  marginY: number;
  position: PageNumberPosition;
  outputFilename?: string;
}

export type PageSizePreset = "A3" | "A4" | "A5" | "Letter" | "Legal" | "Fit";
export type PageOrientation = "portrait" | "landscape" | "auto";
export type MarginPreset = "none" | "small" | "medium" | "large" | "custom";
export type ImageFitMode = "contain" | "cover" | "actual";

export interface ImagesToPdfSettings {
  pageSize: PageSizePreset;
  orientation: PageOrientation;
  marginPreset: MarginPreset;
  customMarginPt?: number;
  fitMode: ImageFitMode;
  backgroundColorHex?: string;
  outputFilename?: string;
}

export type PdfRenderDpi = 72 | 96 | 150 | 200 | 300;

export interface PdfToImageSettings {
  format: "jpg" | "png";
  dpi: PdfRenderDpi;
  quality?: number; // 10-100 for JPG only
  pagesRangeText?: string; // empty = all pages
  backgroundColor?: string; // "transparent" allowed for PNG
  baseFilename?: string;
}
