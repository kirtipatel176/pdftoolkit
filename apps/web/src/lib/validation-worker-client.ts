import type { FileValidationPipelineResult } from "@pdftoolkit/types";
import type { WorkerValidationRequest } from "@pdftoolkit/worker-manager";

const STARTUP_TIMEOUT_MS = 30_000;
const VALIDATION_TIMEOUT_MS = 15_000;

export function validateInWorker(
  request: WorkerValidationRequest,
): Promise<FileValidationPipelineResult> {
  return new Promise((resolve) => {
    let worker: Worker | undefined;
    let timer: ReturnType<typeof setTimeout>;
    let phase: "starting" | "validating" | "finished" = "starting";

    const finish = (result: FileValidationPipelineResult) => {
      if (phase === "finished") return;
      phase = "finished";
      clearTimeout(timer);
      worker?.terminate();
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

    try {
      worker = new Worker(
        new URL("../workers/validation.worker.ts", import.meta.url),
        { type: "module" },
      );
    } catch {
      fail("WORKER_FAILURE");
      return;
    }

    // Downloading the worker and its modules is separate from parsing a file.
    timer = setTimeout(() => fail("WORKER_FAILURE"), STARTUP_TIMEOUT_MS);
    worker.onerror = worker.onmessageerror = () => fail("WORKER_FAILURE");
    worker.onmessage = ({ data }) => {
      if (phase === "finished") return;
      if (phase === "starting" && data?.type === "VALIDATION_READY") {
        clearTimeout(timer);
        phase = "validating";
        // Keep the hard parsing limit, even if the worker stalls synchronously.
        timer = setTimeout(
          () => fail("PROCESSING_TIMEOUT"),
          VALIDATION_TIMEOUT_MS,
        );
        try {
          worker.postMessage(request, [request.buffer]);
        } catch {
          fail("WORKER_FAILURE");
        }
        return;
      }
      if (
        phase === "validating" &&
        data?.jobId === request.jobId &&
        data.type === "VALIDATION_RESULT" &&
        typeof data.payload?.accepted === "boolean"
      ) {
        finish(data.payload);
      } else {
        fail("WORKER_FAILURE");
      }
    };
  });
}
