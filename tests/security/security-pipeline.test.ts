import { QpdfEngineAdapter } from "@pdftoolkit/pdf-engine";
import { describe, it, expect, vi } from "vitest";
import { DEVICE_PROCESSING_LIMITS, mbToBytes } from "@pdftoolkit/config";
import {
  BatchValidator,
  FilenameSanitizer,
  SignatureValidator,
  PDFStructureValidator,
} from "@pdftoolkit/validation-engine";
import {
  OutputValidationEngine,
  PDFActiveContentInspector,
  PDFPasswordHandler,
  PasswordAttemptManager,
  SecurityValidationPipeline,
} from "@pdftoolkit/security-engine";
import { WorkerManager } from "@pdftoolkit/worker-manager";
import { TemporaryResourceManager } from "@pdftoolkit/cleanup-manager";

function asciiBytes(text: string): Uint8Array {
  return new TextEncoder().encode(text);
}

function makeMinimalValidPdf(
  extra = "",
  trailer = "",
  pageData = "",
): Uint8Array {
  let text = `%PDF-1.7\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Count 1 /Kids [5 0 R] >>\nendobj\n${extra}\n5 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 600 800] ${pageData} >>\nendobj\n`;
  const xref = text.length;
  const offsets = Array.from({ length: 6 }, (_, i) =>
    text.indexOf(i + " 0 obj"),
  );
  text +=
    "xref\n0 6\n" +
    offsets
      .map((n) =>
        n === -1
          ? "0000000000 65535 f \n"
          : String(n).padStart(10, "0") + " 00000 n \n",
      )
      .join("");
  return asciiBytes(
    text +
      `trailer\n<< /Size 6 /Root 1 0 R ${trailer} >>\nstartxref\n${xref}\n%%EOF`,
  );
}

function makeMinimalPng(width = 100, height = 100): Uint8Array {
  const buf = new Uint8Array(33);
  buf.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0);
  buf.set([0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52], 8); // IHDR
  buf[16] = (width >>> 24) & 0xff;
  buf[17] = (width >>> 16) & 0xff;
  buf[18] = (width >>> 8) & 0xff;
  buf[19] = width & 0xff;
  buf[20] = (height >>> 24) & 0xff;
  buf[21] = (height >>> 16) & 0xff;
  buf[22] = (height >>> 8) & 0xff;
  buf[23] = height & 0xff;
  buf[25] = 6; // RGBA
  return buf;
}

function makeMinimalJpg(width = 200, height = 150): Uint8Array {
  return new Uint8Array([
    0xff,
    0xd8, // SOI
    0xff,
    0xc0,
    0x00,
    0x0b,
    0x08,
    (height >> 8) & 0xff,
    height & 0xff,
    (width >> 8) & 0xff,
    width & 0xff,
    0x03,
    0x01,
    0x11,
    0x00,
    0xff,
    0xd9, // EOI
  ]);
}

function makeMinimalWebP(width = 300, height = 200): Uint8Array {
  const buf = new Uint8Array(30);
  buf.set(asciiBytes("RIFF"), 0);
  buf.set(asciiBytes("WEBP"), 8);
  buf.set(asciiBytes("VP8X"), 12);
  const w = width - 1;
  const h = height - 1;
  buf[24] = w & 0xff;
  buf[25] = (w >> 8) & 0xff;
  buf[26] = (w >> 16) & 0xff;
  buf[27] = h & 0xff;
  buf[28] = (h >> 8) & 0xff;
  buf[29] = (h >> 16) & 0xff;
  return buf;
}

function makeMinimalHeic(): Uint8Array {
  const buf = new Uint8Array(16);
  buf.set(asciiBytes("ftypheic"), 4);
  return buf;
}

describe("Phase 3 Security Validation Pipeline", () => {
  it("accepts valid PDF, JPG, PNG, WebP, and HEIC fixtures", async () => {
    expect(
      (
        await SecurityValidationPipeline.validateFileBytes({
          bytes: makeMinimalValidPdf(),
          filename: "valid.pdf",
          allowedFormats: ["pdf"],
          maxFileSizeBytes: mbToBytes(20),
        })
      ).accepted,
    ).toBe(true);

    expect(
      (
        await SecurityValidationPipeline.validateFileBytes({
          bytes: makeMinimalJpg(),
          filename: "photo.jpg",
          allowedFormats: ["jpg", "png", "webp", "heic"],
          maxFileSizeBytes: mbToBytes(15),
        })
      ).accepted,
    ).toBe(true);

    expect(
      (
        await SecurityValidationPipeline.validateFileBytes({
          bytes: makeMinimalPng(),
          filename: "graphic.png",
          allowedFormats: ["jpg", "png", "webp"],
          maxFileSizeBytes: mbToBytes(15),
        })
      ).accepted,
    ).toBe(true);

    expect(
      (
        await SecurityValidationPipeline.validateFileBytes({
          bytes: makeMinimalWebP(),
          filename: "web.webp",
          allowedFormats: ["webp"],
          maxFileSizeBytes: mbToBytes(15),
        })
      ).accepted,
    ).toBe(true);

    expect(
      (
        await SecurityValidationPipeline.validateFileBytes({
          bytes: makeMinimalHeic(),
          filename: "iphone.heic",
          allowedFormats: ["heic"],
          maxFileSizeBytes: mbToBytes(15),
        })
      ).accepted,
    ).toBe(true);
  });

  it("rejects empty files, executables, SVG/HTML payloads, and mismatched signatures", async () => {
    expect(
      (
        await SecurityValidationPipeline.validateFileBytes({
          bytes: new Uint8Array(0),
          filename: "empty.pdf",
          allowedFormats: ["pdf"],
          maxFileSizeBytes: mbToBytes(20),
        })
      ).errorCode,
    ).toBe("EMPTY_FILE");

    expect(
      (
        await SecurityValidationPipeline.validateFileBytes({
          bytes: new Uint8Array([0x4d, 0x5a, 0x90, 0x00]),
          filename: "fake.pdf",
          allowedFormats: ["pdf"],
          maxFileSizeBytes: mbToBytes(20),
        })
      ).errorCode,
    ).toBe("UNSAFE_FILE");

    expect(
      (
        await SecurityValidationPipeline.validateFileBytes({
          bytes: asciiBytes("<svg onload=alert(1)></svg>"),
          filename: "xss.png",
          allowedFormats: ["png"],
          maxFileSizeBytes: mbToBytes(15),
        })
      ).errorCode,
    ).toBe("INVALID_FILE_SIGNATURE");

    expect(
      SignatureValidator.inspect(makeMinimalPng(), "spoofed.pdf")
        .detectedExtension,
    ).toBe("png");
  });

  it("rejects truncated and malformed PDFs", async () => {
    const truncated = asciiBytes("%PDF-1.7\n1 0 obj\n<< /Type /Catalog >>");
    const res = await SecurityValidationPipeline.validateFileBytes({
      bytes: truncated,
      filename: "truncated.pdf",
      allowedFormats: ["pdf"],
      maxFileSizeBytes: mbToBytes(20),
    });
    expect(res.accepted).toBe(false);
    expect(res.errorCode).toBe("MALFORMED_PDF");
  });

  it("routes standard-encrypted PDFs to PASSWORD_REQUIRED and rejects unsupported encryption", async () => {
    const stdEncrypted = await QpdfEngineAdapter.encrypt(
      makeMinimalValidPdf(),
      {
        userPassword: "UserSecret",
        ownerPassword: "OwnerSecret",
      },
    );
    const stdRes = await SecurityValidationPipeline.validateFileBytes({
      bytes: stdEncrypted,
      filename: "locked.pdf",
      allowedFormats: ["pdf"],
      maxFileSizeBytes: mbToBytes(20),
    });
    expect(stdRes.accepted).toBe(false);
    expect(stdRes.lifecycleState).toBe("PASSWORD_REQUIRED");
    expect(stdRes.errorCode).toBe("PDF_PASSWORD_REQUIRED");

    const drmEncrypted = makeMinimalValidPdf(
      "4 0 obj\n<< /Filter /Adobe.PubSec /V 4 >>\nendobj",
      "/Encrypt 4 0 R",
    );
    const drmRes = await SecurityValidationPipeline.validateFileBytes({
      bytes: drmEncrypted,
      filename: "drm.pdf",
      allowedFormats: ["pdf"],
      maxFileSizeBytes: mbToBytes(20),
    });
    expect(drmRes.accepted).toBe(false);
    expect(drmRes.errorCode).toBe("UNSUPPORTED_ENCRYPTION");
  });

  it("rejects active PDF scripts in strict mode while allowing ordinary hyperlinks with context", async () => {
    const jsPdf = makeMinimalValidPdf(
      "3 0 obj\n<< /S /JavaScript /JS (app.alert(1)) >>\nendobj",
    );
    const jsRes = await SecurityValidationPipeline.validateFileBytes({
      bytes: jsPdf,
      mode: "strict",
      filename: "active.pdf",
      allowedFormats: ["pdf"],
      maxFileSizeBytes: mbToBytes(20),
    });
    expect(jsRes.accepted).toBe(false);
    expect(jsRes.errorCode).toBe("UNSUPPORTED_ACTIVE_CONTENT");

    const uriOnly = await PDFActiveContentInspector.inspect(
      await PDFStructureValidator.inspect(
        makeMinimalValidPdf(
          "3 0 obj\n<< /S /URI /URI (https://pdftoolkit.in) >>\nendobj",
        ),
      ),
    );
    expect(uriOnly.safeToProcess).toBe(true);
    expect(uriOnly.hasExternalUris).toBe(true);
  });

  it("warns on digitally signed PDFs", async () => {
    const signed = makeMinimalValidPdf(
      "3 0 obj\n<< /Type /Sig /ByteRange [0 10 20 30] >>\nendobj",
    );
    const res = await SecurityValidationPipeline.validateFileBytes({
      bytes: signed,
      filename: "signed.pdf",
      allowedFormats: ["pdf"],
      maxFileSizeBytes: mbToBytes(20),
    });
    expect(res.accepted).toBe(true);
    expect(res.warnings.some((w) => w.includes("signature"))).toBe(true);
  });

  it("enforces page, dimension, and batch resource limits", async () => {
    const hugeDims = await SecurityValidationPipeline.validateFileBytes({
      bytes: makeMinimalPng(13000, 100),
      filename: "huge-width.png",
      allowedFormats: ["png"],
      maxFileSizeBytes: mbToBytes(20),
    });
    expect(hugeDims.accepted).toBe(false);
    expect(hugeDims.errorCode).toBe("INVALID_IMAGE_DIMENSIONS");

    const hugeMp = await SecurityValidationPipeline.validateFileBytes({
      bytes: makeMinimalPng(9000, 9000),
      filename: "huge-mp.png",
      allowedFormats: ["png"],
      maxFileSizeBytes: mbToBytes(20),
    });
    expect(hugeMp.accepted).toBe(false);
    expect(hugeMp.errorCode).toBe("PIXEL_LIMIT_EXCEEDED");

    const oversizedPage = await SecurityValidationPipeline.validateFileBytes({
      bytes: makeMinimalValidPdf("", "", "/UserUnit 25"),
      filename: "oversized.pdf",
      allowedFormats: ["pdf"],
      maxFileSizeBytes: mbToBytes(20),
    });
    expect(oversizedPage.accepted).toBe(false);
    expect(oversizedPage.errorCode).toBe("RESOURCE_LIMIT_EXCEEDED");

    const batchRes = BatchValidator.validateBatch({
      toolId: "merge-pdf",
      fileSizesBytes: [mbToBytes(15), mbToBytes(15)],
      pdfPageCounts: [200, 150],
      deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
    });
    expect(batchRes.valid).toBe(false);
    expect(batchRes.errorCode).toBe("PAGE_LIMIT_EXCEEDED");
  });

  it("sanitizes unsafe filenames, reserved names, and traversal attempts", () => {
    expect(
      FilenameSanitizer.sanitize("../../etc/passwd\u0000.pdf", "pdf"),
    ).toBe("passwd.pdf");
    expect(FilenameSanitizer.sanitize("CON.pdf", "pdf")).toBe("CON_file.pdf");
    expect(FilenameSanitizer.sanitize("invoice.exe.pdf", "pdf")).toBe(
      "invoice.exe.pdf",
    );
    expect(
      FilenameSanitizer.sanitize("a".repeat(200) + ".pdf", "pdf").length,
    ).toBeLessThanOrEqual(150);
  });

  it("enforces password attempt limits (5 attempts + 60s cooldown) without storing passwords", async () => {
    const attempts = new PasswordAttemptManager();
    const handler = new PDFPasswordHandler(attempts);

    for (let i = 0; i < 4; i++) {
      const r = await handler.verifyWithEngine({
        documentKey: "doc-1",
        password: "wrong",
        engineVerifier: async () => false,
      });
      expect(r.verified).toBe(false);
      expect(r.locked).toBe(false);
    }

    const fifth = await handler.verifyWithEngine({
      documentKey: "doc-1",
      password: "wrong",
      engineVerifier: async () => false,
    });
    expect(fifth.locked).toBe(true);
    expect(fifth.remainingAttempts).toBe(0);
  });

  it("validates generated outputs and rejects invalid/empty outputs", async () => {
    expect(
      (
        await OutputValidationEngine.validate({
          bytes: new Uint8Array(0),
          expectedFormat: "pdf",
          expectedFilename: "out.pdf",
        })
      ).errorCode,
    ).toBe("OUTPUT_VALIDATION_FAILED");

    expect(
      (
        await OutputValidationEngine.validate({
          bytes: makeMinimalValidPdf(),
          expectedFormat: "pdf",
          expectedFilename: "out.pdf",
        })
      ).valid,
    ).toBe(true);

    // PDF markers embedded in image/content streams are binary data, not PDF
    // dictionaries. These sequences can occur naturally in encoded images.
    const binaryPayload = "/Length 999999999 /JavaScript /JS /AA /URI";
    const pdfWithMarkerLikeImageData = makeMinimalValidPdf(
      `3 0 obj\n<< /Length ${binaryPayload.length} >>\nstream\n${binaryPayload}\nendstream\nendobj\n`,
    );
    const markerOutputCheck = await OutputValidationEngine.validate({
      bytes: pdfWithMarkerLikeImageData,
      expectedFormat: "pdf",
      expectedFilename: "image-data.pdf",
    });
    expect(markerOutputCheck.valid).toBe(true);
    expect(
      (
        await PDFActiveContentInspector.inspect(
          await PDFStructureValidator.inspect(pdfWithMarkerLikeImageData),
        )
      ).safeToProcess,
    ).toBe(true);

    // Binary stream containing >50 '[' bytes must NOT trigger false nesting limit
    const streamPayload = "[".repeat(80);
    const pdfWithBinaryStream = makeMinimalValidPdf(
      `3 0 obj\n<< /Length ${streamPayload.length} >>\nstream\n${streamPayload}\nendstream\nendobj`,
    );
    expect(
      (
        await OutputValidationEngine.validate({
          bytes: pdfWithBinaryStream,
          expectedFormat: "pdf",
          expectedFilename: "image-out.pdf",
        })
      ).valid,
    ).toBe(true);

    // Genuine excessive nesting outside streams must still be rejected
    const deeplyNestedPdf = makeMinimalValidPdf(
      "",
      "",
      `/Deep ${"[".repeat(60)}${"]".repeat(60)}`,
    );
    expect(
      (
        await OutputValidationEngine.validate({
          bytes: deeplyNestedPdf,
          expectedFormat: "pdf",
          expectedFilename: "bad.pdf",
        })
      ).valid,
    ).toBe(false);
  });

  it("enforces worker timeout, cancellation, and temporary resource cleanup", () => {
    vi.useFakeTimers();
    const wm = new WorkerManager(1);
    const onTimeout = vi.fn();

    expect(wm.registerJob("job-1", null, 5000, onTimeout)).toBe(true);
    expect(wm.registerJob("job-2", null, 5000, onTimeout)).toBe(false); // 1 concurrent max
    vi.advanceTimersByTime(5000);
    expect(onTimeout).toHaveBeenCalledTimes(1);
    expect(wm.getActiveJobCount()).toBe(0);
    vi.useRealTimers();

    const cleanup = new TemporaryResourceManager();
    cleanup.registerObjectUrl("blob:https://tools.pdftoolkit.in/123");
    cleanup.registerBuffer(new ArrayBuffer(16));
    const counts = cleanup.cleanupAll();
    expect(counts.revokedUrls).toBe(1);
    expect(counts.releasedBuffers).toBe(1);
  });
});
