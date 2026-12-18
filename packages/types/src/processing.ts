export type ProcessingLifecycleState =
  | "IDLE"
  | "FILES_SELECTED"
  | "VALIDATING"
  | "SECURITY_INSPECTION"
  | "PASSWORD_REQUIRED"
  | "READY"
  | "INITIALIZING_ENGINE"
  | "PROCESSING"
  | "OPTIMIZING"
  | "VERIFYING_OUTPUT"
  | "PREPARING_RESULT"
  | "COMPLETED"
  | "PARTIALLY_COMPLETED"
  | "FAILED"
  | "CANCELLING"
  | "CANCELLED"
  | "DOWNLOADED"
  | "CLEANED_UP";

export type DownloadLifecycleState =
  | "IDLE"
  | "OUTPUT_READY"
  | "DOWNLOAD_REQUESTED"
  | "AD_ELIGIBILITY_CHECK"
  | "AD_REQUIRED"
  | "AD_IN_PROGRESS"
  | "DOWNLOAD_READY"
  | "AWAITING_USER_CLICK"
  | "DOWNLOAD_INITIATED"
  | "DOWNLOAD_FAILED"
  | "EXPIRED"
  | "CLEANED_UP";

export type ProcessingStageId =
  | "validation"
  | "security"
  | "engine"
  | "processing"
  | "verification"
  | "preparing"
  | "ready";

export type ProcessingStageStatus =
  | "pending"
  | "active"
  | "completed"
  | "failed"
  | "cancelled";

export interface ProcessingStageItem {
  id: ProcessingStageId;
  label: string;
  status: ProcessingStageStatus;
}

export type FileItemProcessingStatus =
  | "waiting"
  | "validating"
  | "processing"
  | "verifying"
  | "completed"
  | "failed"
  | "cancelled";

export type ProcessingEventType =
  | "JOB_STARTED"
  | "VALIDATION_STARTED"
  | "VALIDATION_COMPLETED"
  | "SECURITY_INSPECTION_STARTED"
  | "SECURITY_INSPECTION_COMPLETED"
  | "ENGINE_INITIALIZED"
  | "PROCESSING_STARTED"
  | "JOB_PROGRESS"
  | "FILE_COMPLETED"
  | "FILE_FAILED"
  | "OUTPUT_VERIFICATION_STARTED"
  | "OUTPUT_VERIFICATION_COMPLETED"
  | "JOB_COMPLETED"
  | "JOB_FAILED"
  | "JOB_CANCELLED"
  | "WORKER_ERROR";

export interface ProcessingEvent {
  jobId: string;
  type: ProcessingEventType;
  timestamp: number;
  percent?: number | null;
  stage?: ProcessingStageId;
  message?: string;
  fileId?: string;
  filePercent?: number | null;
  completedFiles?: number;
  totalFiles?: number;
  processedPages?: number;
  totalPages?: number;
  errorCode?: ProcessingErrorCode;
  errorMessage?: string;
}

export type ProcessingErrorCode =
  | "FILE_TOO_LARGE"
  | "UNSUPPORTED_FORMAT"
  | "TOO_MANY_FILES"
  | "CORRUPTED_PDF"
  | "PASSWORD_PROTECTED_PDF"
  | "INCORRECT_PASSWORD"
  | "UNSUPPORTED_ENCRYPTION"
  | "UNSAFE_DOCUMENT"
  | "RESOURCE_LIMIT_EXCEEDED"
  | "PROCESSING_TIMEOUT"
  | "TARGET_SIZE_UNREACHABLE"
  | "OUTPUT_VALIDATION_FAILED"
  | "SERVICE_UNAVAILABLE"
  | "PDF_LOAD_FAILED"
  | "PDF_MERGE_FAILED"
  | "PDF_SPLIT_FAILED"
  | "PDF_ROTATION_FAILED"
  | "PDF_PAGE_REMOVAL_FAILED"
  | "PDF_EXTRACTION_FAILED"
  | "PDF_ORGANIZATION_FAILED"
  | "PDF_NUMBERING_FAILED"
  | "IMAGE_EMBED_FAILED"
  | "PDF_RENDER_FAILED"
  | "INVALID_PAGE_RANGE"
  | "INVALID_PAGE_SELECTION"
  | "EMPTY_OUTPUT_DOCUMENT"
  | "UNSUPPORTED_PDF_FEATURE"
  | "ZIP_GENERATION_FAILED"
  | "OUTPUT_SIZE_EXCEEDED"
  | "PROCESSING_CANCELLED"
  | "PAGE_LIMIT_EXCEEDED"
  | "PIXEL_LIMIT_EXCEEDED"
  | "PDF_COMPRESSION_FAILED"
  | "PDF_OPTIMIZER_UNAVAILABLE"
  | "PDF_ENCRYPTION_FAILED"
  | "PDF_DECRYPTION_FAILED"
  | "PDF_PASSWORD_REQUIRED"
  | "INVALID_PDF_PASSWORD"
  | "PASSWORD_MISMATCH"
  | "PASSWORD_LENGTH_EXCEEDED"
  | "PASSWORD_ATTEMPT_LIMIT"
  | "COMPRESSION_TIMEOUT"
  | "OUTPUT_ENCRYPTION_MISMATCH"
  | "OUTPUT_DECRYPTION_FAILED"
  | "WASM_INITIALIZATION_FAILED"
  | "WORKER_EXECUTION_FAILED"
  | "DOWNLOAD_FAILED"
  | "EMPTY_FILE"
  | "INVALID_FILE_SIGNATURE"
  | "MALFORMED_PDF"
  | "UNSUPPORTED_ACTIVE_CONTENT"
  | "FILE_COUNT_EXCEEDED"
  | "BATCH_LIMIT_EXCEEDED"
  | "INVALID_IMAGE_DIMENSIONS"
  | "MALFORMED_FILE"
  | "FILE_READ_FAILED"
  | "MINIMUM_FILES_REQUIRED"
  | "INVALID_TARGET_SIZE"
  | "INVALID_OUTPUT_FILENAME"
  | "DOWNLOAD_EXPIRED"
  | "IMAGE_LOAD_FAILED"
  | "IMAGE_COMPRESSION_FAILED"
  | "IMAGE_RESIZE_FAILED"
  | "IMAGE_CROP_FAILED"
  | "IMAGE_CONVERSION_FAILED"
  | "INVALID_CROP_AREA";

export interface WorkspaceFile {
  id: string;
  file: File;
  name: string;
  sizeBytes: number;
  declaredMimeType: string;
  extension: string;
  /** Basic frontend check status only; not structural/malware verification. */
  basicCheckPassed: boolean;
  validationWarnings?: readonly string[];
  basicCheckError?: string;
  pageCount?: number;
  dimensions?: { width: number; height: number };
  processingStatus?: FileItemProcessingStatus;
  processingProgress?: number | null;
  processingError?: string;
}

export interface ProcessingErrorInfo {
  code: ProcessingErrorCode;
  title: string;
  message: string;
  recoverable: boolean;
  severity?: "error" | "warning" | "info" | "success";
  hint?: string;
  details?: readonly { label: string; value: string }[];
}

export interface ProcessingResult {
  jobId: string;
  toolId: string;
  originalTotalBytes: number;
  generatedTotalBytes: number;
  reductionPercent: number;
  targetSizeBytes?: number;
  targetAchieved?: boolean;
  outputFilename: string;
  outputFormat: string;
  isZipBundle: boolean;
  /** True only when real engine output exists; false for dev-only demonstrations. */
  isMockPreview: boolean;
  createdAt: number;
  expiresAt: number;
  objectUrl?: string;
  pageCount?: number;
  durationMs?: number;
  fileCount?: number;
  completedFileCount?: number;
  failedFileCount?: number;
  inputDimensions?: { width: number; height: number };
  outputDimensions?: { width: number; height: number };
  appliedQuality?: number;
}

export interface ProcessingEngineContract<TSettings = Record<string, unknown>> {
  readonly toolId: string;
  process(params: {
    files: readonly WorkspaceFile[];
    settings: TSettings;
    signal: AbortSignal;
    onProgress?: (percent: number | null, stage: string) => void;
  }): Promise<ProcessingResult>;
}
