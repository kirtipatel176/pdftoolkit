import { z } from "zod";
import type { ProcessingEvent, ProcessingStageId } from "@pdftoolkit/types";

const processingStageIdSchema = z.enum([
  "validation",
  "security",
  "engine",
  "processing",
  "verification",
  "preparing",
  "ready",
]);

const processingEventTypeSchema = z.enum([
  "JOB_STARTED",
  "VALIDATION_STARTED",
  "VALIDATION_COMPLETED",
  "SECURITY_INSPECTION_STARTED",
  "SECURITY_INSPECTION_COMPLETED",
  "ENGINE_INITIALIZED",
  "PROCESSING_STARTED",
  "JOB_PROGRESS",
  "FILE_COMPLETED",
  "FILE_FAILED",
  "OUTPUT_VERIFICATION_STARTED",
  "OUTPUT_VERIFICATION_COMPLETED",
  "JOB_COMPLETED",
  "JOB_FAILED",
  "JOB_CANCELLED",
  "WORKER_ERROR",
]);

export const processingEventSchema = z.object({
  jobId: z.string().min(1).max(128),
  type: processingEventTypeSchema,
  timestamp: z.number().finite(),
  percent: z.number().min(0).max(100).nullable().optional(),
  stage: processingStageIdSchema.optional(),
  message: z.string().max(300).optional(),
  fileId: z.string().max(128).optional(),
  filePercent: z.number().min(0).max(100).nullable().optional(),
  completedFiles: z.number().int().min(0).optional(),
  totalFiles: z.number().int().min(0).optional(),
  processedPages: z.number().int().min(0).optional(),
  totalPages: z.number().int().min(0).optional(),
  errorMessage: z.string().max(500).optional(),
});

/**
 * Validates an incoming worker/engine event and rejects stale events
 * belonging to previous or cancelled jobs.
 */
export function validateAndFilterProcessingEvent(
  rawEvent: unknown,
  activeJobId: string | null
): ProcessingEvent | null {
  if (!activeJobId) return null;
  const parsed = processingEventSchema.safeParse(rawEvent);
  if (!parsed.success) return null;
  if (parsed.data.jobId !== activeJobId) return null;
  return parsed.data as ProcessingEvent;
}

/**
 * Maps an engine stage string to a canonical ProcessingStageId.
 */
export function inferStageIdFromMessage(
  message: string,
  percent: number | null
): ProcessingStageId {
  const lower = message.toLowerCase();
  if (lower.includes("validat") && !lower.includes("output")) return "validation";
  if (lower.includes("security") || lower.includes("inspect")) return "security";
  if (lower.includes("initializ") || lower.includes("load")) return "engine";
  if (lower.includes("verif") || lower.includes("check")) return "verification";
  if (lower.includes("prepar") || lower.includes("zip") || lower.includes("archive")) {
    return "preparing";
  }
  if (percent === 100 && lower.includes("ready")) return "ready";
  return "processing";
}
