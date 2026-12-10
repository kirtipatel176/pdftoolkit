import {
  PDFProcessingRouter,
  setQpdfBrowserOrigin,
} from "@pdftoolkit/pdf-engine";
import { workerPdfJobRequestSchema } from "@pdftoolkit/worker-manager";

self.onmessage = async (event: MessageEvent<unknown>) => {
  const parsed = workerPdfJobRequestSchema.safeParse(event.data);
  if (!parsed.success || parsed.data.toolId !== "protect-pdf") {
    self.postMessage({
      jobId: "unknown",
      type: "ERROR",
      errorCode: "WORKER_EXECUTION_FAILED",
      errorMessage: "Invalid PDF encryption worker request.",
    });
    return;
  }

  const { jobId, baseOrigin, files, deviceLimits, settings } = parsed.data;
  if (baseOrigin) setQpdfBrowserOrigin(baseOrigin);

  try {
    const res = await PDFProcessingRouter.execute(
      {
        jobId,
        toolId: "protect-pdf",
        files: files.map((f) => ({
          id: f.id,
          filename: f.filename,
          bytes: new Uint8Array(f.buffer),
          password: f.password,
        })),
        deviceLimits,
        onProgress: (percent, stage) => {
          self.postMessage({ jobId, type: "PROGRESS", percent, stage });
        },
      },
      settings
    );

    const transfer: Transferable[] = res.outputs.map((o) => o.bytes.buffer);
    self.postMessage(
      {
        jobId,
        type: "RESULT",
        payload: res,
      },
      { transfer }
    );
  } catch (err) {
    self.postMessage({
      jobId,
      type: "ERROR",
      errorCode: "WORKER_EXECUTION_FAILED",
      errorMessage:
        err instanceof Error ? err.message : "Encryption worker failed.",
    });
  }
};
