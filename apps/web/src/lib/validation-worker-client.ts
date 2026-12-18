import type { FileValidationPipelineResult } from "@pdftoolkit/types";
import type { WorkerValidationRequest } from "@pdftoolkit/worker-manager";

// Terminating a dedicated worker also stops synchronous parsing/WASM on timeout.
export function validateInWorker(
  request: WorkerValidationRequest,
): Promise<FileValidationPipelineResult> {
  return new Promise((resolve) => {
    const worker = new Worker(
      new URL("../workers/validation.worker.ts", import.meta.url),
      { type: "module" },
    );
    const finish = (result: FileValidationPipelineResult) => {
      clearTimeout(timer);
      worker.terminate();
      resolve(result);
    };
    const fail = (errorCode: "PROCESSING_TIMEOUT" | "WORKER_FAILURE") =>
      finish({
        accepted: false,
        lifecycleState: "REJECTED",
        errorCode,
        detectedFormat: null,
        sanitizedFilename: request.filename,
        warnings: [],
      });
    const timer = setTimeout(() => fail("PROCESSING_TIMEOUT"), 15_000);
    worker.onmessage = ({ data }) => {
      if (data.jobId === request.jobId && data.type === "VALIDATION_RESULT")
        finish(data.payload);
      else fail("WORKER_FAILURE");
    };
    worker.onerror = worker.onmessageerror = () => fail("WORKER_FAILURE");
    worker.postMessage(request, [request.buffer]);
  });
}
