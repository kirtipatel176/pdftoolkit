import { describe, it, expect } from "vitest";
import { DEVICE_PROCESSING_LIMITS } from "@pdftoolkit/config";
import {
  PDFProcessingRouter,
  QpdfEngineAdapter,
  resetWasmLoaderCacheForTests,
} from "@pdftoolkit/pdf-engine";
import { makeImageHeavyPdf, makeTextHeavyPdf } from "../fixtures/pdf-fixtures";

describe("Performance: WASM Init, Compression, and Encryption Benchmarks", () => {
  it("measures QPDF WASM cold init, compression, and AES-256 roundtrip within device budgets", async () => {
    resetWasmLoaderCacheForTests();
    const pdf = await makeTextHeavyPdf(5, { withMetadata: true });

    const tInit0 = performance.now();
    const check = await QpdfEngineAdapter.checkIntegrity(pdf);
    const coldInitMs = performance.now() - tInit0;
    expect(check.valid).toBe(true);
    expect(coldInitMs).toBeLessThan(10_000);

    const imgPdf = await makeImageHeavyPdf(2, 400, 400);
    const tComp0 = performance.now();
    const comp = await PDFProcessingRouter.execute(
      {
        jobId: "perf-comp",
        toolId: "compress-pdf",
        files: [{ id: "f1", filename: "img.pdf", bytes: imgPdf }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      { mode: "recommended" }
    );
    const compMs = performance.now() - tComp0;
    expect(comp.success).toBe(true);
    expect(compMs).toBeLessThan(10_000);

    const tEnc0 = performance.now();
    const enc = await PDFProcessingRouter.execute(
      {
        jobId: "perf-enc",
        toolId: "protect-pdf",
        files: [{ id: "f1", filename: "doc.pdf", bytes: pdf }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      { userPassword: "PerfPassword123!", confirmPassword: "PerfPassword123!" }
    );
    const encMs = performance.now() - tEnc0;
    expect(enc.success).toBe(true);
    expect(encMs).toBeLessThan(10_000);

    const tDec0 = performance.now();
    const dec = await PDFProcessingRouter.execute(
      {
        jobId: "perf-dec",
        toolId: "unlock-pdf",
        files: [{ id: "f1", filename: "doc-enc.pdf", bytes: enc.outputs[0]!.bytes }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      { password: "PerfPassword123!", confirmAuthorized: true }
    );
    const decMs = performance.now() - tDec0;
    expect(dec.success).toBe(true);
    expect(decMs).toBeLessThan(10_000);

    // Log actual observed benchmarks for the evidence report
    console.info(
      JSON.stringify({
        benchmark: "phase-4.1",
        coldWasmInitMs: Math.round(coldInitMs),
        compressMs: Math.round(compMs),
        compressOrigBytes: imgPdf.length,
        compressOutBytes: comp.generatedTotalBytes,
        encryptMs: Math.round(encMs),
        decryptMs: Math.round(decMs),
      })
    );
  });
});
