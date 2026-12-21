"use client";

import type {
  PDFProcessContext,
  PDFProcessResult,
} from "@pdftoolkit/pdf-engine";
import {
  PDFAdvancedWorkerManager,
  type WorkerPdfJobResponse,
} from "@pdftoolkit/worker-manager";

const sharedWorkerManager = new PDFAdvancedWorkerManager(1);

function createWorkerForTool(
  toolId: "compress-pdf" | "protect-pdf" | "unlock-pdf",
): Worker | null {
  if (typeof Worker === "undefined") return null;
  if (toolId === "compress-pdf") {
    return new Worker(
      new URL("../workers/pdf-compression.worker.ts", import.meta.url),
      { type: "module" },
    );
  }
  if (toolId === "protect-pdf") {
    return new Worker(
      new URL("../workers/pdf-encryption.worker.ts", import.meta.url),
      { type: "module" },
    );
  }
  return new Worker(
    new URL("../workers/pdf-decryption.worker.ts", import.meta.url),
    { type: "module" },
  );
}

/**
 * Runs heavy WASM-backed PDF operations (compression, encryption, decryption)
 * in a lazy dedicated Web Worker with deadline enforcement, cancellation, buffer
 * transfer, and automatic crash recovery.
 */
export async function executePdfJobInWorker(
  ctx: PDFProcessContext,
  settings: Record<string, unknown>,
): Promise<PDFProcessResult> {
  const toolId = ctx.toolId;
  const isAdvancedWorkerTool =
    toolId === "compress-pdf" ||
    toolId === "protect-pdf" ||
    toolId === "unlock-pdf";

  if (!isAdvancedWorkerTool || typeof Worker === "undefined") {
    const { PDFProcessingRouter } = await import("@pdftoolkit/pdf-engine");
    return PDFProcessingRouter.execute(ctx, settings);
  }

  let worker: Worker | null = null;
  try {
    worker = createWorkerForTool(toolId);
  } catch {
    worker = null;
  }

  if (!worker) {
    const { PDFProcessingRouter } = await import("@pdftoolkit/pdf-engine");
    return PDFProcessingRouter.execute(ctx, settings);
  }

  const timeoutMs = ctx.deviceLimits.maxProcessingDurationSeconds * 1000;

  return new Promise<PDFProcessResult>((resolve) => {
    let settled = false;

    const finish = (res: PDFProcessResult) => {
      if (settled) return;
      settled = true;
      ctx.signal?.removeEventListener("abort", onAbort);
      sharedWorkerManager.releaseJob(ctx.jobId);
      resolve(res);
    };

    const failWith = (
      errorCode: PDFProcessResult["errorCode"],
      errorMessage: string,
    ) => {
      finish({
        jobId: ctx.jobId,
        toolId: ctx.toolId,
        success: false,
        outputs: [],
        originalTotalBytes: ctx.files.reduce((s, f) => s + f.bytes.length, 0),
        generatedTotalBytes: 0,
        inputPageCount: 0,
        outputPageCount: 0,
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

    const registered = sharedWorkerManager.registerWorkerJob(
      ctx.jobId,
      worker,
      timeoutMs,
      () => {
        failWith(
          toolId === "compress-pdf"
            ? "COMPRESSION_TIMEOUT"
            : "PROCESSING_TIMEOUT",
          `Processing exceeded the ${ctx.deviceLimits.maxProcessingDurationSeconds}-second limit.`,
        );
      },
    );

    if (!registered) {
      worker.terminate();
      failWith(
        "WORKER_EXECUTION_FAILED",
        "Another processing job is already active. Wait for it to complete or cancel it.",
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
          (msg.errorCode as PDFProcessResult["errorCode"]) ??
            "WORKER_EXECUTION_FAILED",
          msg.errorMessage,
        );
        return;
      }

      if (msg.type === "RESULT") {
        finish(msg.payload as PDFProcessResult);
      }
    };

    worker.onerror = () => {
      failWith(
        "WORKER_EXECUTION_FAILED",
        "The background processing worker stopped unexpectedly. Please try again.",
      );
    };

    const payloadFiles = ctx.files.map((f) => {
      const copy = f.bytes.slice();
      return {
        id: f.id,
        filename: f.filename,
        buffer: copy.buffer,
        password: f.password,
      };
    });

    worker.postMessage(
      {
        jobId: ctx.jobId,
        toolId,
        baseOrigin:
          typeof window !== "undefined" ? window.location.origin : undefined,
        files: payloadFiles,
        deviceLimits: ctx.deviceLimits,
        reprotectPassword: ctx.reprotectPassword,
        settings,
      },
      payloadFiles.map((f) => f.buffer),
    );
  });
}
