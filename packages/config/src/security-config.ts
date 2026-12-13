import type {
  FutureBackendSecurityLimits,
  SecurityErrorCode,
  SecurityLimits,
} from "@pdftoolkit/types";
import { COMPRESSION_LIMITS, GLOBAL_PROCESSING_LIMITS, kbToBytes, mbToBytes } from "./limits";

export const PHASE3_SECURITY_LIMITS: SecurityLimits = {
  maxDecodedStreamBytes: mbToBytes(32),
  maxTotalDecodedDataBytes: mbToBytes(128),
  maxPdfObjects: 50_000,
  maxNestingDepth: 50,
  maxRenderedPixelsPerPage: 20_000_000,
  maxTotalRenderedPixelsPerJob: 200_000_000,
  maxPasswordAttemptsPerDocument: 5,
  passwordRetryCooldownSeconds: 60,
  anonymousSessionDurationSeconds: 30 * 60,
  downloadAuthorizationDurationSeconds: 60,
  serverOutputRetentionSeconds: 15 * 60,
};

export const FUTURE_BACKEND_SECURITY_LIMITS: FutureBackendSecurityLimits = {
  generalApiRpmPerSession: 60,
  processingRpmPerSession: 5,
  processingRpmPerIp: 20,
  downloadRpmPerSession: 10,
  concurrentJobsPerSession: 1,
  concurrentJobsPerIp: 2,
  anonymousSessionLifetimeSeconds: 30 * 60,
  downloadAuthorizationLifetimeSeconds: 60,
  maxJsonRequestBytes: kbToBytes(64),
};

export const PROTECT_PDF_PASSWORD_POLICY = {
  minLength: 12,
  maxLength: 64,
  maxUtf8Bytes: 127,
  targetAlgorithm: "AES-256",
  encryptionRevision: 6,
} as const;

export const DEVICE_RESOURCE_BUDGETS = {
  mobile: {
    maxPdfRenderPages: 20,
    workerMemoryBudgetMb: 128,
  },
  tablet: {
    maxPdfRenderPages: 30,
    workerMemoryBudgetMb: 192,
  },
  desktop: {
    maxPdfRenderPages: 50,
    workerMemoryBudgetMb: 256,
  },
} as const;

export const TOOL_SPECIFIC_LIMITS: Record<
  string,
  { maxFiles: number; maxCombinedPages?: number; maxPagesPerFile?: number }
> = {
  "merge-pdf": {
    maxFiles: GLOBAL_PROCESSING_LIMITS.maxFilesPerBatch,
    maxCombinedPages: GLOBAL_PROCESSING_LIMITS.maxCombinedPdfPages,
  },
  "split-pdf": { maxFiles: 1, maxPagesPerFile: 200 },
  "compress-pdf": {
    maxFiles: COMPRESSION_LIMITS.maxFilesPerJob,
    maxCombinedPages: COMPRESSION_LIMITS.maxCombinedPages,
  },
  "pdf-to-jpg": { maxFiles: 1, maxPagesPerFile: 50 },
  "pdf-to-png": { maxFiles: 1, maxPagesPerFile: 50 },
  "jpg-to-pdf": { maxFiles: 10 },
  "png-to-pdf": { maxFiles: 10 },
  "rotate-pdf": { maxFiles: 5, maxCombinedPages: 300 },
  "remove-pdf-pages": { maxFiles: 1 },
  "extract-pdf-pages": { maxFiles: 1 },
  "organize-pdf": { maxFiles: 1 },
  "add-page-numbers": { maxFiles: 1 },
  "protect-pdf": { maxFiles: 1 },
  "unlock-pdf": { maxFiles: 1 },
  "crop-image": { maxFiles: 1 },
  "compress-image": { maxFiles: 10 },
  "resize-image": { maxFiles: 10 },
  "jpg-to-png": { maxFiles: 10 },
  "png-to-jpg": { maxFiles: 10 },
  "webp-to-jpg": { maxFiles: 10 },
  "webp-to-png": { maxFiles: 10 },
  "jpg-to-webp": { maxFiles: 10 },
  "png-to-webp": { maxFiles: 10 },
  "heic-to-jpg": { maxFiles: 5 },
};

export const SECURITY_ERROR_CATALOG: Record<
  SecurityErrorCode,
  { title: string; message: string }
> = {
  INVALID_FILE_TYPE: {
    title: "Unsupported file type",
    message: "This file format is not supported for the selected tool.",
  },
  INVALID_FILE_SIGNATURE: {
    title: "File signature mismatch",
    message:
      "The file contents do not match a valid supported binary signature.",
  },
  EMPTY_FILE: {
    title: "Empty file",
    message: "The selected file is 0 bytes and cannot be processed.",
  },
  FILE_TOO_LARGE: {
    title: "File too large",
    message:
      "This file exceeds the maximum allowed size for your device or tool.",
  },
  BATCH_LIMIT_EXCEEDED: {
    title: "Batch size exceeded",
    message: "The combined size of selected files exceeds the batch limit.",
  },
  FILE_COUNT_EXCEEDED: {
    title: "Too many files",
    message: "The number of selected files exceeds the allowed tool limit.",
  },
  PAGE_LIMIT_EXCEEDED: {
    title: "Page limit exceeded",
    message: "This PDF exceeds the maximum number of pages allowed.",
  },
  PIXEL_LIMIT_EXCEEDED: {
    title: "Image resolution too high",
    message: "This image exceeds the maximum allowed megapixel count.",
  },
  INVALID_IMAGE_DIMENSIONS: {
    title: "Invalid image dimensions",
    message:
      "Image width or height is invalid or exceeds the 12,000px maximum dimension.",
  },
  MALFORMED_FILE: {
    title: "Malformed file",
    message: "The file appears truncated or structurally damaged.",
  },
  MALFORMED_PDF: {
    title: "Malformed PDF",
    message:
      "The PDF structure could not be safely parsed (missing header, xref, or catalog).",
  },
  UNSAFE_FILE: {
    title: "Unsafe file rejected",
    message:
      "The file appears to be an executable, HTML/SVG payload, or disallowed archive.",
  },
  UNSUPPORTED_ACTIVE_CONTENT: {
    title: "Unsupported active content",
    message:
      "This PDF contains active scripts, launch actions, or embedded files that cannot be safely processed.",
  },
  PDF_PASSWORD_REQUIRED: {
    title: "Password required",
    message: "This PDF is encrypted. Enter the document password to continue.",
  },
  INVALID_PDF_PASSWORD: {
    title: "Incorrect password",
    message: "The password did not match this PDF document.",
  },
  PASSWORD_ATTEMPT_LIMIT: {
    title: "Password attempt limit reached",
    message:
      "Too many failed password attempts. Please wait 60 seconds before retrying.",
  },
  UNSUPPORTED_ENCRYPTION: {
    title: "Unsupported encryption",
    message:
      "This PDF uses certificate, DRM, or an unsupported security handler.",
  },
  SIGNATURE_INVALIDATION_WARNING: {
    title: "Digital signature detected",
    message:
      "This PDF contains a digital signature. Modifying, compressing, or merging it may invalidate the signature.",
  },
  RESOURCE_LIMIT_EXCEEDED: {
    title: "Resource limit exceeded",
    message:
      "Document object count, nesting depth, or decoded stream size exceeds safe limits.",
  },
  PROCESSING_TIMEOUT: {
    title: "Processing timeout",
    message: "The operation exceeded the maximum allowed processing time.",
  },
  WORKER_FAILURE: {
    title: "Worker error",
    message: "The background worker stopped unexpectedly. Please try again.",
  },
  OUTPUT_VALIDATION_FAILED: {
    title: "Output validation failed",
    message:
      "The generated output did not pass integrity and signature checks.",
  },
  TARGET_SIZE_UNREACHABLE: {
    title: "Target size unreachable",
    message:
      "The requested file size could not be reached without unacceptable quality loss.",
  },
  RATE_LIMIT_EXCEEDED: {
    title: "Rate limit exceeded",
    message: "Too many requests. Please wait a moment and try again.",
  },
  SESSION_EXPIRED: {
    title: "Session expired",
    message: "Your temporary session has expired. Please reload and try again.",
  },
  DOWNLOAD_TOKEN_EXPIRED: {
    title: "Download link expired",
    message: "The temporary download authorization has expired.",
  },
  ADVERTISEMENT_UNAVAILABLE: {
    title: "Advertisement unavailable",
    message: "Continuing download via compliant fallback.",
  },
  DOWNLOAD_FAILED: {
    title: "Download failed",
    message: "Automatic download failed. Use the manual download button.",
  },
  SERVICE_UNAVAILABLE: {
    title: "Processing engine unavailable",
    message: "This processing engine is not yet enabled in the current phase.",
  },
};
