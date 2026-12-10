import { SecurityValidationPipeline } from "@pdftoolkit/security-engine";
import { workerValidationRequestSchema } from "@pdftoolkit/worker-manager";
import type { SupportedFormat } from "@pdftoolkit/types";

self.onmessage = (event: MessageEvent<unknown>) => {
  const parsed = workerValidationRequestSchema.safeParse(event.data);
  if (!parsed.success) {
    self.postMessage({
      jobId: "unknown",
      type: "VALIDATION_ERROR",
      payload: { message: "Invalid worker validation request schema." },
    });
    return;
  }

  const { jobId, filename, allowedFormats, maxFileSizeBytes, buffer } =
    parsed.data;

  const result = SecurityValidationPipeline.validateFileBytes({
    bytes: new Uint8Array(buffer),
    filename,
    allowedFormats: allowedFormats as SupportedFormat[],
    maxFileSizeBytes,
  });

  self.postMessage({
    jobId,
    type: "VALIDATION_RESULT",
    payload: result,
  });
};
