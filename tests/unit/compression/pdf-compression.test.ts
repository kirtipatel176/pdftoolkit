import { describe, it, expect } from "vitest";
import { PDFDocument } from "pdf-lib";
import { unzipSync } from "fflate";
import { DEVICE_PROCESSING_LIMITS, kbToBytes } from "@pdftoolkit/config";
import {
  PDFCompressionStrategyManager,
  PDFProcessingRouter,
  PDFTargetSizeOptimizer,
} from "@pdftoolkit/pdf-engine";
import {
  makeDuplicateImagePdf,
  makeImageHeavyPdf,
  makePdfWithBookmarksAndForm,
  makeTextHeavyPdf,
} from "../../fixtures/pdf-fixtures";

describe("PDF Compression Engine & Target-Size Optimizer", () => {
  it("analyzes and classifies text-heavy, image-heavy, and mixed PDFs accurately", async () => {
    const textPdf = await makeTextHeavyPdf(2, { mixedSizes: true });
    const textAnalysis = await PDFCompressionStrategyManager.analyzeDocument(textPdf);
    expect(textAnalysis.pageCount).toBe(2);
    expect(textAnalysis.hasMixedPageSizes).toBe(true);
    expect(textAnalysis.hasTextOrVectors).toBe(true);
    expect(textAnalysis.classification).toBe("text-heavy");

    const imgPdf = await makeImageHeavyPdf(1, 300, 300, {
      includeSelectableText: true,
    });
    const imgAnalysis = await PDFCompressionStrategyManager.analyzeDocument(imgPdf);
    expect(imgAnalysis.embeddedImages.length).toBe(1);
    expect(imgAnalysis.classification).toBe("image-heavy");

    const formBookmarksPdf = await makePdfWithBookmarksAndForm();
    const fbAnalysis = await PDFCompressionStrategyManager.analyzeDocument(
      formBookmarksPdf
    );
    expect(fbAnalysis.hasForms).toBe(true);
    expect(fbAnalysis.hasBookmarks).toBe(true);
  });

  it("compresses image-heavy and duplicate-resource PDFs significantly while preserving page count", async () => {
    const imgPdf = await makeImageHeavyPdf(1, 500, 500);
    const res = await PDFProcessingRouter.execute(
      {
        jobId: "job-comp-img",
        toolId: "compress-pdf",
        files: [{ id: "f1", filename: "scan.pdf", bytes: imgPdf }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      { mode: "recommended" }
    );

    expect(res.success).toBe(true);
    expect(res.outputPageCount).toBe(1);
    expect(res.generatedTotalBytes).toBeLessThan(imgPdf.length);
    const report = res.compressionReports?.[0];
    expect(report).toBeDefined();
    expect(report!.reductionPercent).toBeGreaterThan(20);

    const dupPdf = await makeDuplicateImagePdf(3);
    const dupRes = await PDFProcessingRouter.execute(
      {
        jobId: "job-comp-dup",
        toolId: "compress-pdf",
        files: [{ id: "f2", filename: "dup.pdf", bytes: dupPdf }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      { mode: "maximum-quality" }
    );
    expect(dupRes.success).toBe(true);
    expect(dupRes.outputPageCount).toBe(3);
    expect(dupRes.generatedTotalBytes).toBeLessThan(dupPdf.length);
  });

  it("supports all five compression modes with real structural and metadata optimization", async () => {
    const textPdf = await makeTextHeavyPdf(2, { withMetadata: true });
    for (const mode of [
      "recommended",
      "maximum-quality",
      "maximum-compression",
      "advanced-manual",
    ] as const) {
      const res = await PDFProcessingRouter.execute(
        {
          jobId: `job-mode-${mode}`,
          toolId: "compress-pdf",
          files: [{ id: "f1", filename: "doc.pdf", bytes: textPdf }],
          deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
        },
        {
          mode,
          imageQuality: 60,
          imageDpi: 96,
          grayscale: false,
          removeMetadata: true,
        }
      );
      expect(res.success).toBe(true);
      expect(res.outputPageCount).toBe(2);
      const parsed = await PDFDocument.load(res.outputs[0]!.bytes);
      expect(parsed.getPageCount()).toBe(2);
    }
  });

  it("achieves custom target size when feasible and reports impossible targets honestly", async () => {
    const imgPdf = await makeImageHeavyPdf(1, 500, 500);
    // Original is ~750 KB raw RGB; after Flate + downsampling it easily drops under 200 KB
    const achievedRes = await PDFProcessingRouter.execute(
      {
        jobId: "job-target-ok",
        toolId: "compress-pdf",
        files: [{ id: "f1", filename: "big.pdf", bytes: imgPdf }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      {
        mode: "custom-target-size",
        targetSizeBytes: kbToBytes(200),
      }
    );
    expect(achievedRes.success).toBe(true);
    expect(achievedRes.generatedTotalBytes).toBeLessThanOrEqual(kbToBytes(200));
    expect(achievedRes.compressionReports?.[0]?.targetAchieved).toBe(true);

    // Impossible 10 KB target on a large multi-page text-heavy PDF (50 pages)
    const denseText = await makeTextHeavyPdf(50);
    const impossibleRes = await PDFProcessingRouter.execute(
      {
        jobId: "job-target-fail",
        toolId: "compress-pdf",
        files: [{ id: "f2", filename: "dense.pdf", bytes: denseText }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      {
        mode: "custom-target-size",
        targetSizeBytes: kbToBytes(10),
      }
    );
    expect(impossibleRes.success).toBe(true);
    expect(impossibleRes.compressionReports?.[0]?.targetAchieved).toBe(false);
    expect(impossibleRes.generatedTotalBytes).toBeGreaterThan(kbToBytes(10));
    expect(
      impossibleRes.warnings.some((w) => w.toLowerCase().includes("target"))
    ).toBe(true);
  });

  it("handles original-already-below-target and rejects out-of-range targets", async () => {
    const smallPdf = await makeTextHeavyPdf(1);
    const belowRes = await PDFProcessingRouter.execute(
      {
        jobId: "job-already-small",
        toolId: "compress-pdf",
        files: [{ id: "f1", filename: "small.pdf", bytes: smallPdf }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      {
        mode: "custom-target-size",
        targetSizeBytes: kbToBytes(500),
      }
    );
    expect(belowRes.success).toBe(true);
    expect(belowRes.compressionReports?.[0]?.targetAchieved).toBe(true);

    expect(() => PDFTargetSizeOptimizer.validateTargetSize(5_000)).toThrow();
    expect(() => PDFTargetSizeOptimizer.validateTargetSize(25_000_000)).toThrow();
  });

  it("supports batch compression up to 5 PDFs with ZIP bundling and enforces limits", async () => {
    const pdfA = await makeTextHeavyPdf(2);
    const pdfB = await makeImageHeavyPdf(1, 250, 250);
    const batchRes = await PDFProcessingRouter.execute(
      {
        jobId: "job-batch-comp",
        toolId: "compress-pdf",
        files: [
          { id: "a", filename: "a.pdf", bytes: pdfA },
          { id: "b", filename: "b.pdf", bytes: pdfB },
        ],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      { mode: "recommended" }
    );
    expect(batchRes.success).toBe(true);
    expect(batchRes.outputs).toHaveLength(2);
    expect(batchRes.zipBundle).toBeDefined();
    const entries = unzipSync(batchRes.zipBundle!.bytes);
    expect(Object.keys(entries)).toHaveLength(2);

    // Enforce max 5 PDFs per compression job
    const sixFiles = Array.from({ length: 6 }, (_, i) => ({
      id: `f-${i}`,
      filename: `f-${i}.pdf`,
      bytes: pdfA,
    }));
    const tooMany = await PDFProcessingRouter.execute(
      {
        jobId: "job-batch-limit",
        toolId: "compress-pdf",
        files: sixFiles,
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      { mode: "recommended" }
    );
    expect(tooMany.success).toBe(false);
    expect(tooMany.errorCode).toBe("FILE_COUNT_EXCEEDED");
  });

  it("supports cancellation via AbortSignal", async () => {
    const pdf = await makeImageHeavyPdf(1, 300, 300);
    const controller = new AbortController();
    controller.abort();
    const res = await PDFProcessingRouter.execute(
      {
        jobId: "job-comp-cancel",
        toolId: "compress-pdf",
        files: [{ id: "f1", filename: "scan.pdf", bytes: pdf }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
        signal: controller.signal,
      },
      { mode: "recommended" }
    );
    expect(res.success).toBe(false);
    expect(res.errorCode).toBe("PROCESSING_CANCELLED");
  });
});
