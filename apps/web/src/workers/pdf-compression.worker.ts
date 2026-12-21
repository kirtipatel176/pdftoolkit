import {
  PDFProcessingRouter,
  setQpdfBrowserOrigin,
} from "@pdftoolkit/pdf-engine";
import { workerPdfJobRequestSchema } from "@pdftoolkit/worker-manager";

self.onmessage = async (event: MessageEvent<unknown>) => {
  const parsed = workerPdfJobRequestSchema.safeParse(event.data);
  if (!parsed.success || parsed.data.toolId !== "compress-pdf") {
    self.postMessage({
      jobId: "unknown",
      type: "ERROR",
      errorCode: "WORKER_EXECUTION_FAILED",
      errorMessage: "Invalid PDF compression worker request.",
    });
    return;
  }

  const { jobId, baseOrigin, files, deviceLimits, settings } = parsed.data;
  if (baseOrigin) setQpdfBrowserOrigin(baseOrigin);

  try {
    const res = await PDFProcessingRouter.execute(
      {
        jobId,
        toolId: "compress-pdf",
        files: files.map((f) => ({
          id: f.id,
          filename: f.filename,
          bytes: new Uint8Array(f.buffer),
          password: f.password,
        })),
        deviceLimits,
        reprotectPassword: parsed.data.reprotectPassword,
        onProgress: (percent, stage) => {
          self.postMessage({ jobId, type: "PROGRESS", percent, stage });
        },
      },
      settings,
    );

    const transfer: Transferable[] = [];
    for (const out of res.outputs) {
      transfer.push(out.bytes.buffer);
    }
    if (res.zipBundle) {
      transfer.push(res.zipBundle.bytes.buffer);
    }

    self.postMessage(
      {
        jobId,
        type: "RESULT",
        payload: res,
      },
      { transfer },
    );
  } catch (err) {
    self.postMessage({
      jobId,
      type: "ERROR",
      errorCode: "WORKER_EXECUTION_FAILED",
      errorMessage:
        err instanceof Error ? err.message : "Compression worker failed.",
    });
  }
};
