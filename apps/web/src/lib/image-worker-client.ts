"use client";

import type {
  ImageProcessContext,
  ImageProcessResult,
} from "@pdftoolkit/image-engine";
import {
  PDFAdvancedWorkerManager,
  type WorkerPdfJobResponse,
} from "@pdftoolkit/worker-manager";

const sharedImageWorkerManager = new PDFAdvancedWorkerManager(1);

function supportsWorkerOffscreenCanvas(): boolean {
  return (
    typeof Worker !== "undefined" &&
    typeof OffscreenCanvas !== "undefined" &&
    typeof createImageBitmap !== "undefined"
  );
}

export async function executeImageJobInWorker(
  ctx: ImageProcessContext,
  settings: Record<string, unknown>
): Promise<ImageProcessResult> {
  if (!supportsWorkerOffscreenCanvas()) {
    const { ImageProcessingRouter } = await import("@pdftoolkit/image-engine");
    return ImageProcessingRouter.execute(ctx, settings);
  }

  let worker: Worker | null = null;
  try {
    worker = new Worker(
      new URL("../workers/image-processing.worker.ts", import.meta.url),
      { type: "module" }
    );
  } catch {
    worker = null;
  }

  if (!worker) {
    const { ImageProcessingRouter } = await import("@pdftoolkit/image-engine");
    return ImageProcessingRouter.execute(ctx, settings);
  }

  const timeoutMs = ctx.deviceLimits.maxProcessingDurationSeconds * 1000;

  return new Promise<ImageProcessResult>((resolve) => {
    let settled = false;

    const finish = (res: ImageProcessResult) => {
      if (settled) return;
      settled = true;
      ctx.signal?.removeEventListener("abort", onAbort);
      sharedImageWorkerManager.releaseJob(ctx.jobId);
      resolve(res);
    };

    const failWith = (
      errorCode: ImageProcessResult["errorCode"],
      errorMessage: string
    ) => {
      finish({
        jobId: ctx.jobId,
        toolId: ctx.toolId,
        success: false,
        outputs: [],
        originalTotalBytes: ctx.files.reduce((s, f) => s + f.bytes.length, 0),
        generatedTotalBytes: 0,
        durationMs: 0,
        warnings: [],
        errorCode,
        errorMessage,
      });
    };

    const onAbort = () => {
      failWith("PROCESSING_CANCELLED", "Processing cancelled by user.");
    };

    if (ctx.signal?.aborted) {
      worker.terminate();
      failWith("PROCESSING_CANCELLED", "Processing cancelled by user.");
      return;
    }

    ctx.signal?.addEventListener("abort", onAbort, { once: true });

    const registered = sharedImageWorkerManager.registerWorkerJob(
      ctx.jobId,
      worker,
      timeoutMs,
      () => {
        failWith(
          "PROCESSING_TIMEOUT",
          `Processing exceeded the ${ctx.deviceLimits.maxProcessingDurationSeconds}-second limit.`
        );
      }
    );

    if (!registered) {
      worker.terminate();
      failWith(
        "WORKER_EXECUTION_FAILED",
        "Another processing job is already active. Wait for it to complete or cancel it."
      );
      return;
    }

    worker.onmessage = (event: MessageEvent<WorkerPdfJobResponse>) => {
      const msg = event.data;
      if (!msg || msg.jobId !== ctx.jobId) return;

      if (msg.type === "PROGRESS") {
        ctx.onProgress?.(msg.percent, msg.stage);
        return;
      }

      if (msg.type === "ERROR") {
        failWith(
          (msg.errorCode as ImageProcessResult["errorCode"]) ??
            "WORKER_EXECUTION_FAILED",
          msg.errorMessage
        );
        return;
      }

      if (msg.type === "RESULT") {
        finish(msg.payload as ImageProcessResult);
      }
    };

    worker.onerror = () => {
      failWith(
        "WORKER_EXECUTION_FAILED",
        "The background image worker stopped unexpectedly. Please try again."
      );
    };

    const payloadFiles = ctx.files.map((f) => {
      const copy = f.bytes.slice();
      return {
        id: f.id,
        filename: f.filename,
        buffer: copy.buffer,
        declaredMimeType: f.declaredMimeType,
      };
    });

    worker.postMessage(
      {
        jobId: ctx.jobId,
        toolId: ctx.toolId,
        files: payloadFiles,
        deviceLimits: ctx.deviceLimits,
        settings,
      },
      payloadFiles.map((f) => f.buffer)
    );
  });
}
