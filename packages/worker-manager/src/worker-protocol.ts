import { z } from "zod";

export const workerValidationRequestSchema = z.object({
  jobId: z.string().min(1).max(100),
  type: z.literal("VALIDATE_FILE"),
  baseOrigin: z.string(),
  deviceClass: z.enum(["mobile", "tablet", "desktop"]),
  filename: z.string().min(1).max(300),
  allowedFormats: z.array(z.string()),
  maxFileSizeBytes: z.number().positive(),
  buffer: z.instanceof(ArrayBuffer),
});

export type WorkerValidationRequest = z.infer<
  typeof workerValidationRequestSchema
>;

export interface WorkerValidationResponse {
  jobId: string;
  type: "VALIDATION_RESULT" | "VALIDATION_ERROR";
  payload: unknown;
}

export const workerPdfJobRequestSchema = z.object({
  jobId: z.string().min(1).max(120),
  toolId: z.enum(["compress-pdf", "protect-pdf", "unlock-pdf"]),
  baseOrigin: z.string().optional(),
  reprotectPassword: z.string().optional(),
  files: z.array(
    z.object({
      id: z.string().min(1),
      filename: z.string().min(1).max(300),
      buffer: z.instanceof(ArrayBuffer),
      password: z.string().optional(),
    }),
  ),
  deviceLimits: z.object({
    deviceClass: z.enum(["mobile", "tablet", "desktop"]),
    maxPdfFileSizeBytes: z.number().positive(),
    maxImageFileSizeBytes: z.number().positive(),
    maxBatchSizeBytes: z.number().positive(),
    maxFilesPerBatch: z.number().positive(),
    maxPdfPagesPerFile: z.number().positive(),
    maxImageMegapixels: z.number().positive(),
    maxProcessingDurationSeconds: z.number().positive(),
  }),
  settings: z.record(z.string(), z.unknown()),
});

export type WorkerPdfJobRequest = z.infer<typeof workerPdfJobRequestSchema>;

export type WorkerPdfJobResponse =
  | {
      jobId: string;
      type: "PROGRESS";
      percent: number | null;
      stage: string;
    }
  | {
      jobId: string;
      type: "RESULT";
      payload: unknown;
    }
  | {
      jobId: string;
      type: "ERROR";
      errorCode: string;
      errorMessage: string;
    };
