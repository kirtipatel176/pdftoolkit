export type SecurityLifecycleState =
  | "IDLE"
  | "FILE_SELECTED"
  | "BASIC_VALIDATION"
  | "STRUCTURAL_VALIDATION"
  | "ENCRYPTION_CHECK"
  | "PASSWORD_REQUIRED"
  | "PASSWORD_VALIDATING"
  | "ACTIVE_CONTENT_INSPECTION"
  | "RESOURCE_VALIDATION"
  | "VALIDATED"
  | "REJECTED"
  | "CANCELLED"
  | "CLEANED_UP";

export type SecurityErrorCode =
  | "INVALID_FILE_TYPE"
  | "INVALID_FILE_SIGNATURE"
  | "EMPTY_FILE"
  | "FILE_TOO_LARGE"
  | "BATCH_LIMIT_EXCEEDED"
  | "FILE_COUNT_EXCEEDED"
  | "PAGE_LIMIT_EXCEEDED"
  | "PIXEL_LIMIT_EXCEEDED"
  | "INVALID_IMAGE_DIMENSIONS"
  | "MALFORMED_FILE"
  | "MALFORMED_PDF"
  | "UNSAFE_FILE"
  | "UNSUPPORTED_ACTIVE_CONTENT"
  | "PDF_PASSWORD_REQUIRED"
  | "INVALID_PDF_PASSWORD"
  | "PASSWORD_ATTEMPT_LIMIT"
  | "UNSUPPORTED_ENCRYPTION"
  | "SIGNATURE_INVALIDATION_WARNING"
  | "RESOURCE_LIMIT_EXCEEDED"
  | "PROCESSING_TIMEOUT"
  | "WORKER_FAILURE"
  | "OUTPUT_VALIDATION_FAILED"
  | "TARGET_SIZE_UNREACHABLE"
  | "RATE_LIMIT_EXCEEDED"
  | "SESSION_EXPIRED"
  | "DOWNLOAD_TOKEN_EXPIRED"
  | "ADVERTISEMENT_UNAVAILABLE"
  | "DOWNLOAD_FAILED"
  | "SERVICE_UNAVAILABLE";

export interface SecurityLimits {
  maxDecodedStreamBytes: number;
  maxTotalDecodedDataBytes: number;
  maxPdfObjects: number;
  maxNestingDepth: number;
  maxRenderedPixelsPerPage: number;
  maxTotalRenderedPixelsPerJob: number;
  maxPasswordAttemptsPerDocument: number;
  passwordRetryCooldownSeconds: number;
  anonymousSessionDurationSeconds: number;
  downloadAuthorizationDurationSeconds: number;
  serverOutputRetentionSeconds: number;
}

export interface FileSignatureValidationResult {
  valid: boolean;
  detectedMimeType: string | null;
  detectedExtension: string | null;
  sanitizedFilename: string;
  reasons: readonly string[];
}

export interface PDFStructureInspection {
  valid: boolean;
  version: string | null;
  hasXref: boolean;
  hasTrailer: boolean;
  hasCatalog: boolean;
  pageCount: number;
  objectCount: number;
  maxNestingDepth: number;
  maxStreamLengthBytes: number;
  totalStreamLengthBytes: number;
  isEncrypted: boolean;
  hasDigitalSignature: boolean;
  reasons: readonly string[];
}

export type ActiveContentSeverity = "info" | "warning" | "sanitize" | "reject";

export interface ActiveContentFinding {
  token: string;
  /** Internal diagnostics only. Compressed objects may have no physical offset. */
  ruleCode: string;
  objectNumber?: number;
  byteOffset?: number;
  severity: ActiveContentSeverity;
  description: string;
}

export interface PDFActiveContentReport {
  safeToProcess: boolean;
  findings: readonly ActiveContentFinding[];
  hasJavaScript: boolean;
  hasAutomaticActions: boolean;
  hasEmbeddedFiles: boolean;
  hasForms: boolean;
  hasDigitalSignatures: boolean;
  hasExternalUris: boolean;
  rejectedReasons: readonly string[];
  warnings: readonly string[];
}

export interface PDFEncryptionInfo {
  isEncrypted: boolean;
  supported: boolean;
  algorithm?: string;
  version?: number;
  revision?: number;
  keyLengthBits?: number;
  requiresPassword: boolean;
}

export interface ImageValidationResult {
  valid: boolean;
  format: "jpg" | "png" | "webp" | "heic" | null;
  width: number;
  height: number;
  megapixels: number;
  isAnimatedOrMultiFrame: boolean;
  hasTransparency: boolean;
  estimatedDecodedBytes: number;
  reasons: readonly string[];
}

export interface FileValidationPipelineResult {
  accepted: boolean;
  lifecycleState: SecurityLifecycleState;
  sanitizedFilename: string;
  detectedFormat: string | null;
  errorCode?: SecurityErrorCode;
  userMessage?: string;
  warnings: readonly string[];
  /** Present only if repair, decryption or sanitation changed the working copy. */
  workingBytes?: Uint8Array;
  pdfStructure?: PDFStructureInspection;
  pdfActiveContent?: PDFActiveContentReport;
  pdfEncryption?: PDFEncryptionInfo;
  imageInfo?: ImageValidationResult;
}

export interface FutureBackendSecurityLimits {
  generalApiRpmPerSession: number;
  processingRpmPerSession: number;
  processingRpmPerIp: number;
  downloadRpmPerSession: number;
  concurrentJobsPerSession: number;
  concurrentJobsPerIp: number;
  anonymousSessionLifetimeSeconds: number;
  downloadAuthorizationLifetimeSeconds: number;
  maxJsonRequestBytes: number;
}
