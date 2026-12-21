import type {
  CapabilityProfile,
  DeviceClass,
  DeviceProcessingLimits,
  GlobalProcessingLimits,
  ProcessingErrorCode,
  SecurityLimits,
  SupportedFormat,
} from "@pdftoolkit/types";

/** Decimal byte units used consistently across PDFToolkit. */
export const DECIMAL_KB = 1_000;
export const DECIMAL_MB = 1_000_000;

export function kbToBytes(kb: number): number {
  return kb * DECIMAL_KB;
}

export function mbToBytes(mb: number): number {
  return mb * DECIMAL_MB;
}

export function formatDecimalBytes(bytes: number): string {
  if (bytes >= DECIMAL_MB) {
    const mb = bytes / DECIMAL_MB;
    return `${Number.isInteger(mb) ? mb : mb.toFixed(1)} MB`;
  }
  const kb = Math.round(bytes / DECIMAL_KB);
  return `${kb} KB`;
}

const batchCap = mbToBytes(50);
export const outputSizeLimit = (batchBytes: number) =>
  Math.floor(batchBytes * 1.25);

export const GLOBAL_PROCESSING_LIMITS: GlobalProcessingLimits = {
  maxPdfFileSizeBytes: mbToBytes(20),
  maxImageFileSizeBytes: mbToBytes(20),
  maxBatchSizeBytes: batchCap,
  maxFilesPerBatch: 10,
  maxPdfPagesPerFile: 200,
  maxCombinedPdfPages: 300,
  maxImageMegapixels: 40,
  maxImageWidthPx: 12_000,
  maxImageHeightPx: 12_000,
  maxOutputSizeBytes: outputSizeLimit(batchCap),
  maxConcurrentJobsPerSession: 1,
  maxProcessingDurationSeconds: 60,
  maxTransientRetries: 2,
  maxFilenameLength: 150,
};

export const DEVICE_PROCESSING_LIMITS: Record<
  DeviceClass,
  DeviceProcessingLimits
> = {
  mobile: {
    deviceClass: "mobile",
    maxPdfFileSizeBytes: mbToBytes(10),
    maxImageFileSizeBytes: mbToBytes(10),
    maxBatchSizeBytes: mbToBytes(25),
    maxFilesPerBatch: 5,
    maxPdfPagesPerFile: 50,
    maxImageMegapixels: 16,
    maxProcessingDurationSeconds: 30,
  },
  tablet: {
    deviceClass: "tablet",
    maxPdfFileSizeBytes: mbToBytes(15),
    maxImageFileSizeBytes: mbToBytes(15),
    maxBatchSizeBytes: mbToBytes(35),
    maxFilesPerBatch: 8,
    maxPdfPagesPerFile: 100,
    maxImageMegapixels: 24,
    maxProcessingDurationSeconds: 45,
  },
  desktop: {
    deviceClass: "desktop",
    maxPdfFileSizeBytes: mbToBytes(20),
    maxImageFileSizeBytes: mbToBytes(20),
    maxBatchSizeBytes: batchCap,
    maxFilesPerBatch: 10,
    maxPdfPagesPerFile: 200,
    maxImageMegapixels: 40,
    maxProcessingDurationSeconds: 60,
  },
};

export function resolveCapabilityLimits(
  profile: CapabilityProfile = {},
): DeviceProcessingLimits {
  const {
    hardwareConcurrency = 4,
    deviceMemoryGb = 8,
    viewportWidth = 1280,
    coarsePointer = false,
  } = profile;

  if (
    deviceMemoryGb <= 2 ||
    hardwareConcurrency <= 2 ||
    (coarsePointer && viewportWidth < 640)
  ) {
    return DEVICE_PROCESSING_LIMITS.mobile;
  }

  if (deviceMemoryGb <= 4 || (coarsePointer && viewportWidth <= 1366)) {
    return DEVICE_PROCESSING_LIMITS.tablet;
  }

  return DEVICE_PROCESSING_LIMITS.desktop;
}

export const SECURITY_LIMITS: SecurityLimits = {
  maxDecodedStreamBytes: mbToBytes(64),
  maxTotalDecodedDataBytes: mbToBytes(256),
  maxPdfObjects: 200_000,
  maxNestingDepth: 50,
  maxRenderedPixelsPerPage: 20_000_000,
  maxTotalRenderedPixelsPerJob: 200_000_000,
  maxPasswordAttemptsPerDocument: 5,
  passwordRetryCooldownSeconds: 60,
  anonymousSessionDurationSeconds: 30 * 60,
  downloadAuthorizationDurationSeconds: 60,
  serverOutputRetentionSeconds: 15 * 60,
};

export const COMPRESSION_LIMITS = {
  maxFilesPerJob: 5,
  maxCombinedPages: 200,
  minTargetSizeBytes: kbToBytes(10),
  minImageTargetSizeBytes: kbToBytes(5),
  maxTargetSizeBytes: mbToBytes(20),
  defaultTargetSizeBytes: kbToBytes(200),
  defaultIterations: 5,
  maxIterations: 10,
  defaultImageQuality: 75,
  defaultImageDpi: 150,
} as const;

export const VALIDATION_MESSAGES: Record<
  string,
  { title: string; message: string }
> = {
  FILE_TOO_LARGE: {
    title: "File exceeds size limit",
    message:
      "The selected file is larger than the allowed limit for this tool and device.",
  },
  UNSUPPORTED_FORMAT: {
    title: "Unsupported file format",
    message:
      "Please select a file matching the supported formats for this tool.",
  },
  TOO_MANY_FILES: {
    title: "Too many files selected",
    message:
      "You have exceeded the maximum number of files or batch size allowed.",
  },
  CORRUPTED_PDF: {
    title: "Malformed or unreadable PDF",
    message:
      "This PDF structure could not be verified. Please check that the file is not damaged.",
  },
  PASSWORD_PROTECTED_PDF: {
    title: "Password-protected PDF",
    message: "This PDF is encrypted. Enter the document password to continue.",
  },
  PDF_PASSWORD_REQUIRED: {
    title: "Password required",
    message:
      "This PDF is encrypted. Enter the authorized password to continue.",
  },
  INCORRECT_PASSWORD: {
    title: "Incorrect password",
    message:
      "The password did not match. Please verify and try again within the attempt limit.",
  },
  INVALID_PDF_PASSWORD: {
    title: "Incorrect password",
    message:
      "The entered password could not unlock this PDF. Please verify and try again.",
  },
  PASSWORD_MISMATCH: {
    title: "Passwords do not match",
    message: "The password and confirmation password must match.",
  },
  PASSWORD_LENGTH_EXCEEDED: {
    title: "Password length invalid",
    message:
      "Password must be between 8 and 64 characters and within supported byte limits.",
  },
  PASSWORD_ATTEMPT_LIMIT: {
    title: "Attempt limit reached",
    message:
      "Maximum password attempts reached. Please wait 60 seconds before trying again.",
  },
  UNSUPPORTED_ENCRYPTION: {
    title: "Unsupported encryption",
    message:
      "This document uses certificate, DRM, or an unsupported encryption scheme.",
  },
  UNSAFE_DOCUMENT: {
    title: "Document blocked by safety check",
    message:
      "Active scripts or disallowed embedded content were detected during inspection.",
  },
  RESOURCE_LIMIT_EXCEEDED: {
    title: "Document complexity limit exceeded",
    message:
      "This file exceeds page, object, nesting, or decoded stream limits.",
  },
  PROCESSING_TIMEOUT: {
    title: "Processing timed out",
    message:
      "The operation took longer than the allowed duration. Try a smaller file or batch.",
  },
  COMPRESSION_TIMEOUT: {
    title: "Compression timed out",
    message:
      "Compression exceeded the allowed processing time. Try fewer pages or a simpler mode.",
  },
  TARGET_SIZE_UNREACHABLE: {
    title: "Target size not reached",
    message:
      "The output could not reach your exact target size without unacceptable quality loss.",
  },
  OUTPUT_VALIDATION_FAILED: {
    title: "Output verification failed",
    message:
      "The generated file did not pass output integrity checks. Please try again.",
  },
  OUTPUT_ENCRYPTION_MISMATCH: {
    title: "Encryption verification failed",
    message:
      "The protected PDF could not be verified with the provided password.",
  },
  OUTPUT_DECRYPTION_FAILED: {
    title: "Decryption verification failed",
    message:
      "The unlocked PDF still appears encrypted or could not be opened without a password.",
  },
  PDF_COMPRESSION_FAILED: {
    title: "PDF compression failed",
    message:
      "Unable to compress this PDF document. Please check the file and settings.",
  },
  PDF_OPTIMIZER_UNAVAILABLE: {
    title: "PDF optimizer unavailable",
    message:
      "The WebAssembly PDF optimization engine could not be initialized.",
  },
  PDF_ENCRYPTION_FAILED: {
    title: "PDF encryption failed",
    message: "Unable to encrypt this PDF document.",
  },
  PDF_DECRYPTION_FAILED: {
    title: "PDF decryption failed",
    message: "Unable to decrypt this PDF document with the provided password.",
  },
  WASM_INITIALIZATION_FAILED: {
    title: "Engine initialization failed",
    message:
      "Could not initialize the browser PDF processing engine. Please reload and try again.",
  },
  WORKER_EXECUTION_FAILED: {
    title: "Background processing error",
    message: "The background worker stopped unexpectedly. Please try again.",
  },
  DOWNLOAD_FAILED: {
    title: "Download failed",
    message:
      "Automatic download could not start. Use the Download Now button below.",
  },
  ZIP_GENERATION_FAILED: {
    title: "ZIP creation failed",
    message: "Could not bundle the generated files into a ZIP archive.",
  },
  SERVICE_UNAVAILABLE: {
    title: "Processing engine unavailable",
    message: "This tool's processing engine is not yet enabled.",
  },
  IMAGE_LOAD_FAILED: {
    title: "Unable to decode image",
    message:
      "The selected image could not be decoded. Please verify that the file is not corrupted.",
  },
  IMAGE_COMPRESSION_FAILED: {
    title: "Image compression failed",
    message: "Unable to compress this image with the selected settings.",
  },
  IMAGE_RESIZE_FAILED: {
    title: "Image resize failed",
    message: "Unable to resize this image to the requested dimensions.",
  },
  IMAGE_CROP_FAILED: {
    title: "Image crop failed",
    message: "Unable to crop this image using the selected area.",
  },
  IMAGE_CONVERSION_FAILED: {
    title: "Image conversion failed",
    message: "Unable to convert this image to the requested format.",
  },
  INVALID_CROP_AREA: {
    title: "Invalid crop area",
    message:
      "The crop selection must be inside the image bounds and at least 1×1 pixels.",
  },
};

export interface BasicFileCheckInput {
  name: string;
  sizeBytes: number;
  declaredMimeType: string;
}

export interface BasicFileCheckResult {
  valid: boolean;
  code?: ProcessingErrorCode;
  reason?: string;
  extension: string;
}

/**
 * Performs basic frontend file checks (size, declared format/extension) only.
 * Does NOT claim a file is structurally valid or safe from malware.
 */
export function validateBasicFile(
  file: BasicFileCheckInput,
  options: {
    allowedFormats: readonly SupportedFormat[];
    maxFileSizeBytes: number;
  },
): BasicFileCheckResult {
  const parts = file.name.toLowerCase().split(".");
  const extension = parts.length > 1 ? (parts[parts.length - 1] ?? "") : "";

  const normalizedAllowed = options.allowedFormats.map((f) => f.toLowerCase());
  const formatMatch =
    normalizedAllowed.includes(extension) ||
    (extension === "jpeg" && normalizedAllowed.includes("jpg"));

  if (!formatMatch) {
    return {
      valid: false,
      code: "UNSUPPORTED_FORMAT",
      reason: `Declared extension ".${extension || "unknown"}" is not in [${options.allowedFormats.join(", ")}].`,
      extension,
    };
  }

  if (file.sizeBytes > options.maxFileSizeBytes) {
    return {
      valid: false,
      code: "FILE_TOO_LARGE",
      reason: `File is ${formatDecimalBytes(file.sizeBytes)}, exceeding the ${formatDecimalBytes(options.maxFileSizeBytes)} limit.`,
      extension,
    };
  }

  return { valid: true, extension };
}
