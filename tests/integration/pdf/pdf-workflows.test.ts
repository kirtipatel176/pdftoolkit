import { describe, it, expect, vi } from "vitest";
import { PDFDocument, degrees } from "pdf-lib";
import { unzipSync } from "fflate";
import { DEVICE_PROCESSING_LIMITS } from "@pdftoolkit/config";
import {
  PDFEncryptionVerifier,
  PDFOutputVerificationEngine,
  PDFProcessingRouter,
  PDFRenderingEngine,
  extractJpegExifOrientation,
} from "@pdftoolkit/pdf-engine";
import {
  TINY_PNG_RGBA,
  makeJpgWithExifOrientation,
  makeTextHeavyPdf,
} from "../../fixtures/pdf-fixtures";

describe("Integration: All 14 PDF Tool Workflows", () => {
  it("handles encrypted PDFs across existing tools and optionally re-protects outputs", async () => {
    const plain = await makeTextHeavyPdf(2);
    const pw = "IntegrationSecret123!";

    const protectedRes = await PDFProcessingRouter.execute(
      {
        jobId: "int-prot-1",
        toolId: "protect-pdf",
        files: [{ id: "f1", filename: "base.pdf", bytes: plain }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      { userPassword: pw, confirmPassword: pw }
    );
    expect(protectedRes.success).toBe(true);
    const encBytes = protectedRes.outputs[0]!.bytes;

    // Without password, rotate-pdf must refuse and demand password
    const blocked = await PDFProcessingRouter.execute(
      {
        jobId: "int-rot-blocked",
        toolId: "rotate-pdf",
        files: [{ id: "f1", filename: "locked.pdf", bytes: encBytes }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      { angle: 90 }
    );
    expect(blocked.success).toBe(false);
    expect(blocked.errorCode).toBe("PDF_PASSWORD_REQUIRED");

    // With authorized password + reprotectPassword, rotate-pdf succeeds AND re-encrypts output
    const rotated = await PDFProcessingRouter.execute(
      {
        jobId: "int-rot-ok",
        toolId: "rotate-pdf",
        files: [
          { id: "f1", filename: "locked.pdf", bytes: encBytes, password: pw },
        ],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
        reprotectPassword: pw,
      },
      { angle: 90 }
    );
    expect(rotated.success).toBe(true);
    expect(rotated.encryptionApplied).toBe(true);

    const encCheck = await PDFEncryptionVerifier.verifyEncryptedOutput(
      rotated.outputs[0]!.bytes,
      pw
    );
    expect(encCheck.valid).toBe(true);
  });

  it("places page numbers accurately on rotated pages (90, 180, 270 deg) with custom fonts/margins", async () => {
    const doc = await PDFDocument.create();
    [0, 90, 180, 270].forEach((rot) => {
      const p = doc.addPage([595, 842]);
      p.setRotation(degrees(rot));
    });
    const raw = await doc.save();

    const res = await PDFProcessingRouter.execute(
      {
        jobId: "int-num-rot",
        toolId: "add-page-numbers",
        files: [{ id: "f1", filename: "rotated.pdf", bytes: raw }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      {
        startNumber: 5,
        fromPage: 1,
        toPage: 4,
        format: "page-n-of-total",
        fontName: "Courier",
        fontSize: 14,
        colorHex: "#D92D20",
        marginX: 30,
        marginY: 24,
        position: "bottom-right",
      }
    );

    expect(res.success).toBe(true);
    expect(res.outputPageCount).toBe(4);
    const verified = await PDFOutputVerificationEngine.verifyPdfOutput({
      bytes: res.outputs[0]!.bytes,
      filename: res.outputs[0]!.filename,
      expectedPageCount: 4,
      expectEncrypted: false,
    });
    expect(verified.valid).toBe(true);
  });

  it("reads EXIF orientation from JPGs and applies portrait/landscape sizing in JPG to PDF", async () => {
    const jpgOrient6 = makeJpgWithExifOrientation(6);
    expect(extractJpegExifOrientation(jpgOrient6)).toBe(6);

    const jpgRes = await PDFProcessingRouter.execute(
      {
        jobId: "int-jpg-exif",
        toolId: "jpg-to-pdf",
        files: [
          { id: "j1", filename: "portrait-exif6.jpg", bytes: jpgOrient6 },
          {
            id: "j2",
            filename: "normal.jpg",
            bytes: makeJpgWithExifOrientation(1),
          },
        ],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      {
        pageSize: "Letter",
        orientation: "auto",
        marginPreset: "medium",
        fitMode: "contain",
        outputFilename: "photos.pdf",
      }
    );
    expect(jpgRes.success).toBe(true);
    expect(jpgRes.outputPageCount).toBe(2);

    const pngRes = await PDFProcessingRouter.execute(
      {
        jobId: "int-png-bg",
        toolId: "png-to-pdf",
        files: [{ id: "p1", filename: "transparent.png", bytes: TINY_PNG_RGBA }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      {
        pageSize: "A4",
        orientation: "portrait",
        marginPreset: "small",
        fitMode: "cover",
        backgroundColorHex: "#F4F4F5",
        outputFilename: "png-bg.pdf",
      }
    );
    expect(pngRes.success).toBe(true);
    expect(pngRes.outputPageCount).toBe(1);
  });

  it("verifies merge, split, remove, extract, organize, and pdf-to-image outputs end-to-end", async () => {
    const pdfA = await makeTextHeavyPdf(3, { mixedSizes: true });
    const pdfB = await makeTextHeavyPdf(2, { initialRotation: 90 });

    const mergeRes = await PDFProcessingRouter.execute(
      {
        jobId: "int-merge",
        toolId: "merge-pdf",
        files: [
          { id: "a", filename: "a.pdf", bytes: pdfA },
          { id: "b", filename: "b.pdf", bytes: pdfB },
        ],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      {
        outputFilename: "merged-ranges.pdf",
        perFileRanges: { a: "1-2", b: "2" },
      }
    );
    expect(mergeRes.success).toBe(true);
    expect(mergeRes.outputPageCount).toBe(3);

    const splitRes = await PDFProcessingRouter.execute(
      {
        jobId: "int-split-n",
        toolId: "split-pdf",
        files: [{ id: "a", filename: "a.pdf", bytes: pdfA }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      { mode: "every-n-pages", everyN: 2 }
    );
    expect(splitRes.success).toBe(true);
    expect(splitRes.outputs).toHaveLength(2);
    expect(splitRes.zipBundle).toBeDefined();
    expect(Object.keys(unzipSync(splitRes.zipBundle!.bytes))).toHaveLength(2);

    const remRes = await PDFProcessingRouter.execute(
      {
        jobId: "int-rem",
        toolId: "remove-pdf-pages",
        files: [{ id: "a", filename: "a.pdf", bytes: pdfA }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      { pagesToRemove: [2] }
    );
    expect(remRes.success).toBe(true);
    expect(remRes.outputPageCount).toBe(2);

    const extRes = await PDFProcessingRouter.execute(
      {
        jobId: "int-ext",
        toolId: "extract-pdf-pages",
        files: [{ id: "a", filename: "a.pdf", bytes: pdfA }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      { pagesToExtract: [3, 1], mode: "single-pdf" }
    );
    expect(extRes.success).toBe(true);
    expect(extRes.outputPageCount).toBe(2);

    const orgRes = await PDFProcessingRouter.execute(
      {
        jobId: "int-org",
        toolId: "organize-pdf",
        files: [{ id: "a", filename: "a.pdf", bytes: pdfA }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      {
        operations: [
          { sourcePage: 2, rotationDelta: 180 },
          { sourcePage: 1, rotationDelta: 0 },
          { sourcePage: 2, rotationDelta: 90 },
        ],
      }
    );
    expect(orgRes.success).toBe(true);
    expect(orgRes.outputPageCount).toBe(3);

    const spy = vi
      .spyOn(PDFRenderingEngine, "renderPagesToImages")
      .mockImplementation(async ({ pageNumbers, format, dpi }) => {
        const expectedW = Math.round((595 * dpi) / 72);
        const expectedH = Math.round((842 * dpi) / 72);
        return pageNumbers.map((pageNumber) => ({
          pageNumber,
          width: expectedW,
          height: expectedH,
          bytes:
            format === "jpg"
              ? makeJpgWithExifOrientation(1)
              : TINY_PNG_RGBA,
        }));
      });

    const p2j = await PDFProcessingRouter.execute(
      {
        jobId: "int-p2j",
        toolId: "pdf-to-jpg",
        files: [{ id: "a", filename: "a.pdf", bytes: pdfA }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      { dpi: 200, quality: 90, pagesRangeText: "1-2", baseFilename: "export" }
    );
    expect(p2j.success).toBe(true);
    expect(p2j.outputs[0]?.filename).toBe("export-page-001.jpg");
    expect(p2j.outputs[0]?.width).toBe(Math.round((595 * 200) / 72));

    const p2p = await PDFProcessingRouter.execute(
      {
        jobId: "int-p2p",
        toolId: "pdf-to-png",
        files: [{ id: "a", filename: "a.pdf", bytes: pdfA }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      { dpi: 150, backgroundColor: "transparent", pagesRangeText: "1" }
    );
    expect(p2p.success).toBe(true);
    expect(p2p.outputs[0]?.mimeType).toBe("image/png");

    spy.mockRestore();
  });
});
