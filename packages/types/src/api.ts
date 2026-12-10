export interface ApiError {
  code: string;
  message: string;
  requestId?: string;
  retryAfterSeconds?: number;
}

export interface ApiResponse<T> {
  ok: boolean;
  data?: T;
  error?: ApiError;
}

export interface HealthResponse {
  status: "ok" | "degraded";
  version: string;
  timestamp: string;
}

export interface PublicConfigResponse {
  maxPdfSizeBytes: number;
  maxImageSizeBytes: number;
  maxBatchSizeBytes: number;
  maxFilesPerBatch: number;
  adsEnabled: boolean;
  turnstileRequired: boolean;
}

export interface SessionResponse {
  sessionId: string;
  expiresAt: string;
}

export interface SecurityVerifyRequest {
  turnstileToken: string;
  action: "upload" | "job" | "download";
}

export interface SecurityVerifyResponse {
  verified: boolean;
  expiresAt: string;
}

export interface FileValidateRequest {
  filename: string;
  sizeBytes: number;
  declaredMimeType: string;
  magicBytesHex: string;
  toolId: string;
}

export interface FileValidateResponse {
  accepted: boolean;
  sanitizedFilename: string;
  reasons: readonly string[];
}

export interface FileUploadResponse {
  fileId: string;
  expiresAt: string;
}

export interface CreateJobRequest {
  toolId: string;
  fileIds: readonly string[];
  settings: Record<string, unknown>;
}

export type JobStatus =
  | "queued"
  | "processing"
  | "completed"
  | "failed"
  | "cancelled";

export interface JobResponse {
  jobId: string;
  status: JobStatus;
  progress: number;
  outputFileId?: string;
  errorCode?: string;
}

export interface AdsSessionRequest {
  jobId: string;
  placement: "DOWNLOAD_TRANSITION";
}

export interface AdsSessionResponse {
  adSessionId: string;
  eligible: boolean;
}

export interface AdsCallbackRequest {
  adSessionId: string;
  outcome: "completed" | "dismissed" | "unavailable" | "failed";
}

export interface AdsCallbackResponse {
  recorded: boolean;
}

export interface DownloadTokenRequest {
  jobId: string;
  adSessionId?: string;
}

export interface DownloadTokenResponse {
  token: string;
  expiresAt: string;
  downloadPath: string;
}
