/// <reference lib="webworker" />

import {
  ImageProcessingRouter,
  type ImageProcessContext,
  type ImageToolId,
} from "@pdftoolkit/image-engine";
import type { DeviceProcessingLimits } from "@pdftoolkit/types";

interface ImageWorkerRequest {
  jobId: string;
  toolId: ImageToolId;
  files: Array<{
    id: string;
    filename: string;
    buffer: ArrayBuffer;
    declaredMimeType?: string;
  }>;
  deviceLimits: DeviceProcessingLimits;
  settings: Record<string, unknown>;
}

const activeControllers = new Map<string, AbortController>();

self.onmessage = async (event: MessageEvent<ImageWorkerRequest>) => {
  const req = event.data;
  if (!req || !req.jobId) return;

  const controller = new AbortController();
  activeControllers.set(req.jobId, controller);

  try {
    const ctx: ImageProcessContext = {
      jobId: req.jobId,
      toolId: req.toolId,
      files: req.files.map((f) => ({
        id: f.id,
        filename: f.filename,
        bytes: new Uint8Array(f.buffer),
        declaredMimeType: f.declaredMimeType,
      })),
      deviceLimits: req.deviceLimits,
      signal: controller.signal,
      onProgress: (percent, stage) => {
        self.postMessage({
          jobId: req.jobId,
          type: "PROGRESS",
          percent,
          stage,
        });
      },
    };

    const result = await ImageProcessingRouter.execute(ctx, req.settings);
    const transferables: ArrayBuffer[] = [];
    for (const out of result.outputs) {
      transferables.push(out.bytes.buffer as ArrayBuffer);
    }
    if (result.zipBundle) {
      transferables.push(result.zipBundle.bytes.buffer as ArrayBuffer);
    }

    self.postMessage(
      {
        jobId: req.jobId,
        type: "RESULT",
        payload: result,
      },
      transferables
    );
  } catch (err) {
    self.postMessage({
      jobId: req.jobId,
      type: "ERROR",
      errorCode: "WORKER_EXECUTION_FAILED",
      errorMessage:
        err instanceof Error ? err.message : "Image worker execution failed.",
    });
  } finally {
    activeControllers.delete(req.jobId);
  }
};
