import { describe, it, expect, vi } from "vitest";
import { PDFDocument, degrees } from "pdf-lib";
import { unzipSync } from "fflate";
import {
  DEVICE_PROCESSING_LIMITS,
  GLOBAL_PROCESSING_LIMITS,
} from "@pdftoolkit/config";
import {
  PDFProcessingRouter,
  QpdfEngineAdapter,
  PDFRenderingEngine,
  parsePageRanges,
} from "@pdftoolkit/pdf-engine";

async function makePdfBytes(
  pagesCount: number,
  initialRotation = 0,
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pagesCount; i++) {
    const page = doc.addPage([595, 842]);
    page.drawText(`Sample Page ${i + 1}`, { x: 50, y: 750, size: 16 });
    if (initialRotation !== 0) {
      page.setRotation(degrees(initialRotation));
    }
  }
  return doc.save();
}

// 1x1 valid PNG
const TINY_PNG = Uint8Array.from(
  atob(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  ),
  (c) => c.charCodeAt(0),
);

// Minimal valid 1x1 baseline JPEG
const TINY_JPG = Uint8Array.from(
  atob(
    "/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=",
  ),
  (c) => c.charCodeAt(0),
);

describe("Phase 4 PDF Engine (All 11 Tools)", () => {
  it("validates page range syntax cleanly", () => {
    expect(parsePageRanges("1-3, 5", 6).pages).toEqual([1, 2, 3, 5]);
    expect(parsePageRanges("1-10", 5).valid).toBe(false);
    expect(parsePageRanges("", 5).valid).toBe(false);
    expect(parsePageRanges("2-4, 3", 5).valid).toBe(false);
  });

  it("merges multiple PDFs and preserves total page count", async () => {
    const pdfA = await makePdfBytes(2);
    const pdfB = await makePdfBytes(3);
    const res = await PDFProcessingRouter.execute(
      {
        jobId: "job-merge-1",
        toolId: "merge-pdf",
        files: [
          { id: "a", filename: "a.pdf", bytes: pdfA },
          { id: "b", filename: "b.pdf", bytes: pdfB },
        ],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      { outputFilename: "merged.pdf" },
    );

    expect(res.success).toBe(true);
    expect(res.outputPageCount).toBe(5);
    expect(res.outputs[0]?.filename).toBe("merged.pdf");
    const loaded = await PDFDocument.load(res.outputs[0]!.bytes);
    expect(loaded.getPageCount()).toBe(5);
  });

  it("distinguishes the input page limit from the merged output limit", async () => {
    const { maxPdfPagesPerFile, maxCombinedPdfPages } =
      GLOBAL_PROCESSING_LIMITS;
    const files = [
      {
        id: "a",
        filename: "a.pdf",
        bytes: await makePdfBytes(maxPdfPagesPerFile),
      },
      {
        id: "b",
        filename: "b.pdf",
        bytes: await makePdfBytes(maxCombinedPdfPages - maxPdfPagesPerFile + 1),
      },
    ];
    const context = {
      jobId: "merge-boundary",
      toolId: "merge-pdf",
      files,
      deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
    } as const;

    const overflow = await PDFProcessingRouter.execute(context, {});
    expect(overflow.errorCode).toBe("PAGE_LIMIT_EXCEEDED");
    expect(overflow.errorMessage).toContain(String(maxCombinedPdfPages));

    const withinLimit = await PDFProcessingRouter.execute(context, {
      perFileRanges: { b: `1-${maxCombinedPdfPages - maxPdfPagesPerFile}` },
    });
    expect(withinLimit.success).toBe(true);
    expect(withinLimit.outputPageCount).toBe(maxCombinedPdfPages);

    const constrained = await PDFProcessingRouter.execute(
      {
        ...context,
        deviceLimits: DEVICE_PROCESSING_LIMITS.mobile,
      },
      {},
    );
    expect(constrained.errorCode).toBe("PAGE_LIMIT_EXCEEDED");
    expect(constrained.errorMessage).toContain(
      String(DEVICE_PROCESSING_LIMITS.mobile.maxPdfPagesPerFile),
    );
  });

  it("splits PDF by custom ranges and creates a valid ZIP bundle", async () => {
    const pdf = await makePdfBytes(5);
    const res = await PDFProcessingRouter.execute(
      {
        jobId: "job-split-1",
        toolId: "split-pdf",
        files: [{ id: "f1", filename: "doc.pdf", bytes: pdf }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      { mode: "custom-ranges", rangesText: "1-2, 3-5" },
    );

    expect(res.success).toBe(true);
    expect(res.outputs).toHaveLength(2);
    expect(res.outputs[0]?.pageCount).toBe(2);
    expect(res.outputs[1]?.pageCount).toBe(3);
    expect(res.zipBundle).toBeDefined();
    const entries = unzipSync(res.zipBundle!.bytes);
    expect(Object.keys(entries)).toHaveLength(2);
  });

  it("rotates PDF pages and normalizes existing page rotations", async () => {
    const pdf = await makePdfBytes(2, 90);
    const res = await PDFProcessingRouter.execute(
      {
        jobId: "job-rot-1",
        toolId: "rotate-pdf",
        files: [{ id: "f1", filename: "doc.pdf", bytes: pdf }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      { angle: 90, targetPages: [1] },
    );

    expect(res.success).toBe(true);
    const loaded = await PDFDocument.load(res.outputs[0]!.bytes);
    expect(loaded.getPage(0).getRotation().angle).toBe(180);
    expect(loaded.getPage(1).getRotation().angle).toBe(90);
  });

  it("removes selected pages and blocks removing every page", async () => {
    const pdf = await makePdfBytes(4);
    const ok = await PDFProcessingRouter.execute(
      {
        jobId: "job-rem-1",
        toolId: "remove-pdf-pages",
        files: [{ id: "f1", filename: "doc.pdf", bytes: pdf }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      { pagesToRemove: [2, 4] },
    );
    expect(ok.success).toBe(true);
    expect(ok.outputPageCount).toBe(2);

    const failAll = await PDFProcessingRouter.execute(
      {
        jobId: "job-rem-2",
        toolId: "remove-pdf-pages",
        files: [{ id: "f1", filename: "doc.pdf", bytes: pdf }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      { pagesToRemove: [1, 2, 3, 4] },
    );
    expect(failAll.success).toBe(false);
    expect(failAll.errorCode).toBe("EMPTY_OUTPUT_DOCUMENT");
  });

  it("extracts pages into single or separate PDFs", async () => {
    const pdf = await makePdfBytes(4);
    const sep = await PDFProcessingRouter.execute(
      {
        jobId: "job-ext-1",
        toolId: "extract-pdf-pages",
        files: [{ id: "f1", filename: "doc.pdf", bytes: pdf }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      { pagesToExtract: [1, 3], mode: "separate-pdfs" },
    );
    expect(sep.success).toBe(true);
    expect(sep.outputs).toHaveLength(2);
    expect(sep.zipBundle).toBeDefined();
  });

  it("organizes PDF pages (reorder, duplicate, rotate)", async () => {
    const pdf = await makePdfBytes(3);
    const res = await PDFProcessingRouter.execute(
      {
        jobId: "job-org-1",
        toolId: "organize-pdf",
        files: [{ id: "f1", filename: "doc.pdf", bytes: pdf }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      {
        operations: [
          { sourcePage: 3, rotationDelta: 0 },
          { sourcePage: 1, rotationDelta: 90 },
          { sourcePage: 1, rotationDelta: 0 },
        ],
      },
    );
    expect(res.success).toBe(true);
    expect(res.outputPageCount).toBe(3);
    const loaded = await PDFDocument.load(res.outputs[0]!.bytes);
    expect(loaded.getPage(1).getRotation().angle).toBe(90);
  });

  it("adds page numbers without changing page count", async () => {
    const pdf = await makePdfBytes(3);
    const res = await PDFProcessingRouter.execute(
      {
        jobId: "job-num-1",
        toolId: "add-page-numbers",
        files: [{ id: "f1", filename: "doc.pdf", bytes: pdf }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      {
        startNumber: 1,
        fromPage: 1,
        format: "page-n-of-total",
        fontName: "Helvetica",
        fontSize: 12,
        colorHex: "#18181B",
        marginX: 24,
        marginY: 20,
        position: "bottom-center",
      },
    );
    expect(res.success).toBe(true);
    expect(res.outputPageCount).toBe(3);
  });

  it("converts JPG and PNG images to PDF", async () => {
    const jpgRes = await PDFProcessingRouter.execute(
      {
        jobId: "job-jpg-1",
        toolId: "jpg-to-pdf",
        files: [{ id: "j1", filename: "photo.jpg", bytes: TINY_JPG }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      {
        pageSize: "A4",
        orientation: "auto",
        marginPreset: "small",
        fitMode: "contain",
        outputFilename: "jpg-out.pdf",
      },
    );
    expect(jpgRes.success).toBe(true);
    expect(jpgRes.outputPageCount).toBe(1);

    const pngRes = await PDFProcessingRouter.execute(
      {
        jobId: "job-png-1",
        toolId: "png-to-pdf",
        files: [{ id: "p1", filename: "graphic.png", bytes: TINY_PNG }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      {
        pageSize: "Fit",
        orientation: "portrait",
        marginPreset: "none",
        fitMode: "contain",
        outputFilename: "png-out.pdf",
      },
    );
    expect(pngRes.success).toBe(true);
    expect(pngRes.outputPageCount).toBe(1);
  });

  it("executes PDF to JPG and PDF to PNG pipelines via renderer", async () => {
    const pdf = await makePdfBytes(2);
    const spy = vi
      .spyOn(PDFRenderingEngine, "renderPagesToImages")
      .mockImplementation(async ({ pageNumbers, format }) =>
        pageNumbers.map((pageNumber) => ({
          pageNumber,
          width: 1,
          height: 1,
          bytes: format === "jpg" ? TINY_JPG : TINY_PNG,
        })),
      );

    const jpgRes = await PDFProcessingRouter.execute(
      {
        jobId: "job-p2j-1",
        toolId: "pdf-to-jpg",
        files: [{ id: "f1", filename: "doc.pdf", bytes: pdf }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      { format: "jpg", dpi: 150, quality: 85 },
    );
    expect(jpgRes.success).toBe(true);
    expect(jpgRes.outputs).toHaveLength(2);
    expect(jpgRes.zipBundle).toBeDefined();

    const pngRes = await PDFProcessingRouter.execute(
      {
        jobId: "job-p2p-1",
        toolId: "pdf-to-png",
        files: [{ id: "f1", filename: "doc.pdf", bytes: pdf }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      { format: "png", dpi: 150 },
    );
    expect(pngRes.success).toBe(true);
    expect(pngRes.outputs).toHaveLength(2);
    expect(pngRes.zipBundle).toBeDefined();

    spy.mockRestore();
  });

  it("rejects encrypted PDFs without bypassing encryption", async () => {
    const encryptedStub = await QpdfEngineAdapter.encrypt(
      await makePdfBytes(1),
      {
        userPassword: "DocumentPassword",
        ownerPassword: "OwnerPassword",
      },
    );

    const res = await PDFProcessingRouter.execute(
      {
        jobId: "job-enc-1",
        toolId: "rotate-pdf",
        files: [{ id: "f1", filename: "locked.pdf", bytes: encryptedStub }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      { angle: 90 },
    );

    expect(res.success).toBe(false);
    expect(res.errorCode).toBe("PDF_PASSWORD_REQUIRED");
  });
});
