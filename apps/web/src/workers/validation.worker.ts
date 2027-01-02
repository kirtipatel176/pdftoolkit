import { DEVICE_PROCESSING_LIMITS } from "@pdftoolkit/config";
import {
  SecurityValidationPipeline,
  setQpdfBrowserOrigin,
} from "@pdftoolkit/security-engine";
import { workerValidationRequestSchema } from "@pdftoolkit/worker-manager";
import type { SupportedFormat } from "@pdftoolkit/types";

self.onmessage = async (event: MessageEvent<unknown>) => {
  const parsed = workerValidationRequestSchema.safeParse(event.data);
  if (!parsed.success) {
    self.postMessage({ type: "VALIDATION_ERROR" });
    return;
  }
  const {
    jobId,
    filename,
    allowedFormats,
    maxFileSizeBytes,
    buffer,
    deviceClass,
    baseOrigin,
  } = parsed.data;
  try {
    setQpdfBrowserOrigin(baseOrigin);
    const result = await SecurityValidationPipeline.validateFileBytes({
      bytes: new Uint8Array(buffer),
      filename,
      allowedFormats: allowedFormats as SupportedFormat[],
      maxFileSizeBytes,
      deviceLimits: DEVICE_PROCESSING_LIMITS[deviceClass],
    });
    self.postMessage(
      { jobId, type: "VALIDATION_RESULT", payload: result },
      { transfer: result.workingBytes ? [result.workingBytes.buffer] : [] },
    );
  } catch {
    self.postMessage({ jobId, type: "VALIDATION_ERROR" });
  }
};

// The client transfers the file only after module loading has completed.
self.postMessage({ type: "VALIDATION_READY" });
