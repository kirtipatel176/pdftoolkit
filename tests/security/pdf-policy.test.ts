import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PDFDocument, PDFName, PDFString, PDFHexString } from "pdf-lib";
import { zlibSync } from "fflate";
import {
  DEVICE_PROCESSING_LIMITS,
  mbToBytes,
  outputSizeLimit,
} from "@pdftoolkit/config";
import {
  FilenameSanitizer,
  SignatureValidator,
} from "@pdftoolkit/validation-engine";
import { SecurityValidationPipeline } from "@pdftoolkit/security-engine";
import {
  PDFOutputVerificationEngine,
  PDFProcessingRouter,
  QpdfEngineAdapter,
} from "@pdftoolkit/pdf-engine";

const name = PDFName.of;
const text = PDFString.of;
const limits = DEVICE_PROCESSING_LIMITS.desktop;
const validate = (
  bytes: Uint8Array,
  mode: "sanitize" | "strict" = "sanitize",
) =>
  SecurityValidationPipeline.validateFileBytes({
    bytes,
    filename: "lecture.pdf",
    mode,
    allowedFormats: ["pdf"],
    maxFileSizeBytes: limits.maxPdfFileSizeBytes,
  });
const verify = (bytes: Uint8Array) =>
  PDFOutputVerificationEngine.verifyPdfOutput({
    bytes,
    filename: "result.pdf",
    expectedPageCount: 1,
  });

async function fixture(
  edit: (doc: PDFDocument) => void | Promise<void>,
  compressed = true,
) {
  const doc = await PDFDocument.create();
  doc.addPage([612, 792]);
  await edit(doc);
  return doc.save({ useObjectStreams: compressed });
}

describe("Document-aware upload and output policy", () => {
  // Representative export structures, generated locally without vendor software.
  it.each(["LaTeX hyperref", "Word", "Google Docs", "Canva", "Chrome Print"])(
    "accepts %s style links, destinations and subset fonts unchanged",
    async (producer) => {
      const bytes = await fixture((doc) => {
        const { context: ctx, catalog } = doc;
        const page = doc.getPage(0);
        doc.setProducer(producer);
        if (producer === "LaTeX hyperref") {
          catalog.set(
            name("Names"),
            ctx.obj({
              Dests: {
                Names: [text("section.1"), [page.ref, "XYZ", 0, 792, 1]],
              },
            }),
          );
        } else if (producer === "Word") {
          catalog.set(name("MarkInfo"), ctx.obj({ Marked: true }));
          catalog.set(
            name("StructTreeRoot"),
            ctx.register(ctx.obj({ Type: "StructTreeRoot", K: [] })),
          );
        } else if (producer === "Google Docs") {
          page.node.set(name("Tabs"), name("S"));
          page.drawText("Lecture notes");
        } else if (producer === "Canva") {
          const metadata = ctx.stream("<xml>Design</xml>", {
            Type: "Metadata",
            Subtype: "XML",
          });
          catalog.set(name("Metadata"), ctx.register(metadata));
        } else {
          page.node.set(
            name("Group"),
            ctx.obj({ S: "Transparency", CS: "DeviceRGB" }),
          );
        }
        doc.setTitle(
          "Code: /Launch /JS /AA /Encrypt /OpenAction <html> <script>",
        );
        catalog.set(name("OpenAction"), ctx.obj([page.ref, "Fit"]));
        catalog.set(name("AA"), ctx.obj({ WC: { S: "Named", N: "Print" } }));
        catalog.set(
          name("Outlines"),
          ctx.register(ctx.obj({ Type: "Outlines", Count: 0 })),
        );
        page.node.set(
          name("Annots"),
          ctx.obj([
            {
              Subtype: "Link",
              A: { S: "URI", URI: text("https://example.org") },
              Rect: [0, 0, 10, 10],
            },
          ]),
        );
        ctx.register(
          ctx.obj({
            Type: "Font",
            BaseFont: "AAAAAA+Arial",
            Subtype: "TrueType",
          }),
        );
        ctx.register(
          ctx.obj({ S: "GoToR", F: text("references.pdf"), D: [0, "Fit"] }),
        );
      }, producer !== "Word");
      const r = await validate(bytes);
      expect(r.accepted).toBe(true);
      expect(r.workingBytes).toBeUndefined();
      expect(r.warnings).toEqual([]);
      expect((await verify(bytes)).valid).toBe(true);
    },
  );

  it("keeps a long student code listing, stream data, and fillable forms untouched", async () => {
    const bytes = await fixture((doc) => {
      doc.getForm().createTextField("student").addToPage(doc.getPage(0));
      const listing =
        "BT (/JS /Launch /AA /Encrypt /EmbeddedFile <script <html) Tj ET\n".repeat(
          30000,
        );
      doc
        .getPage(0)
        .node.addContentStream(
          doc.context.register(doc.context.stream(listing)),
        );
    });
    const result = await validate(bytes);
    expect(result.accepted).toBe(true);
    expect(result.warnings).toEqual([]);
    expect(result.workingBytes).toBeUndefined();
  });
  it("keeps XFA and signature dictionaries and warns without rewriting", async () => {
    const result = await validate(
      await fixture((doc) => {
        doc.catalog.set(
          name("AcroForm"),
          doc.context.obj({
            XFA: [],
            Fields: [{ FT: "Sig", V: { ByteRange: [0, 1, 2, 3] } }],
          }),
        );
      }),
    );
    expect(result.accepted).toBe(true);
    expect(result.workingBytes).toBeUndefined();
    expect(result.warnings.join(" ")).toMatch(/XFA.*signature/);
  });
  it("checks header versions and offset-zero binary signatures", async () => {
    for (const version of ["1.0", "1.7", "2.0", "1.8", "2.1"]) {
      expect(
        SignatureValidator.inspect(
          new TextEncoder().encode("%PDF-" + version + "\n"),
          "file",
        ).valid,
      ).toBe(["1.0", "1.7", "2.0"].includes(version));
    }
    const original = await fixture(() => {});
    const withJunk = Buffer.concat([
      Buffer.from("junk\n"),
      original,
      Buffer.from("\ntrailing bytes"),
    ]);
    expect((await validate(withJunk)).workingBytes).toBeUndefined();
    expect((await validate(withJunk)).accepted).toBe(true);
    expect(
      (await validate(Buffer.concat([Buffer.from("MZ"), original]))).errorCode,
    ).toBe("UNSAFE_FILE");
  });
  it("repairs lost xref/EOF, rejects unrecoverable truncation", async () => {
    const original = Buffer.from(await fixture(() => {}, false));
    const repaired = await validate(
      original.subarray(0, original.indexOf("%%EOF")),
    );
    expect(repaired.accepted).toBe(true);
    expect((await verify(repaired.workingBytes!)).valid).toBe(true);
    const broken = Buffer.from(
      original.toString("latin1").replace(/startxref\s+\d+/, "startxref\n0"),
      "latin1",
    );
    const fixed = await validate(broken);
    expect(fixed.accepted).toBe(true);
    expect((await verify(fixed.workingBytes!)).valid).toBe(true);
    expect((await validate(original.subarray(0, 24))).accepted).toBe(false);
  });
  it("strips C2PA credentials from a revised catalog without losing its live page tree", async () => {
    const doc = await PDFDocument.create();
    doc.addPage();
    await doc.attach(new Uint8Array([1, 2, 3]), "Content Credentials", {
      mimeType: "application/c2pa",
    });
    const base = Buffer.from(await doc.save({ useObjectStreams: false }));
    const root = doc.context.trailerInfo.Root!;
    const offset = base.length + 1;
    const revision = `\n${root.objectNumber} 1 obj\n${doc.catalog.toString()}\nendobj\n`;
    const trailer = `xref\n${root.objectNumber} 1\n${String(offset).padStart(10, "0")} 00001 n \ntrailer\n<< /Root ${root.objectNumber} 1 R /Size ${doc.context.largestObjectNumber + 1} /Prev ${Number(base.toString("latin1").split("startxref")[1]!.trim().split(/\s/)[0])} >>\nstartxref\n${base.length + revision.length}\n%%EOF`;
    const bytes = Buffer.concat([
      base,
      Buffer.from(revision + trailer, "latin1"),
    ]);
    const result = await validate(bytes);
    expect(result.accepted).toBe(true);
    expect(result.warnings.join(" ")).toContain("C2PA");
    expect(
      result.pdfActiveContent?.findings.find(
        (f) => f.ruleCode === "EMBEDDED_FILE",
      )?.byteOffset,
    ).toBe(bytes.indexOf("/EmbeddedFile\n"));
    expect(
      (await QpdfEngineAdapter.checkIntegrity(result.workingBytes!)).exitCode,
    ).toBe(0);
    expect((await verify(result.workingBytes!)).valid).toBe(true);
  });

  it("opens owner-only protection with no password prompt", async () => {
    const locked = await QpdfEngineAdapter.encrypt(await fixture(() => {}), {
      userPassword: "",
      ownerPassword: "OnlyTheOwner123",
    });
    const unlocked = await validate(locked);
    expect(unlocked.accepted).toBe(true);
    expect(unlocked.pdfEncryption?.requiresPassword).toBe(false);
    expect((await verify(unlocked.workingBytes!)).valid).toBe(true);
  });
  it.each([
    "JavaScript",
    "SubmitForm",
    "ImportData",
    "GoToE",
    "Rendition",
    "Movie",
    "Sound",
    "RichMedia",
    "document script",
    "attachment",
  ])("removes %s and verifies the output", async (kind) => {
    const bytes = await fixture(async (doc) => {
      if (kind === "document script") doc.addJavaScript("example", "void 0");
      else if (kind === "attachment")
        await doc.attach(new Uint8Array([1, 2, 3]), "notes.txt");
      else {
        const action = doc.context.obj({ S: kind });
        if (kind === "JavaScript") action.set(name("JS"), text("void 0"));
        doc.catalog.set(name("OpenAction"), doc.context.register(action));
      }
    });
    expect((await validate(bytes, "strict")).accepted).toBe(false);
    expect((await verify(bytes)).valid).toBe(false);
    const result = await validate(bytes);
    expect(result.accepted).toBe(true);
    expect(result.warnings.join(" ")).toContain("We removed");
    expect((await verify(result.workingBytes!)).valid).toBe(true);
    expect(
      (await validate(result.workingBytes!, "strict")).workingBytes,
    ).toBeUndefined();
    expect(
      (await QpdfEngineAdapter.checkIntegrity(result.workingBytes!)).valid,
    ).toBe(true);
  });
  it("blocks launch in a compressed object even when a different item needs removal", async () => {
    const result = await validate(
      await fixture((doc) => {
        doc.addJavaScript("example", "void 0");
        doc.context.register(doc.context.obj([{ Next: [{ S: "Launch" }] }]));
      }),
    );
    expect(result.errorCode).toBe("UNSUPPORTED_ACTIVE_CONTENT");
    expect(result.workingBytes).toBeUndefined();
  });
  it("reports the parsed action offset internally only", async () => {
    const bytes = await fixture(
      (doc) =>
        doc.catalog.set(name("OpenAction"), doc.context.obj({ S: "Launch" })),
      false,
    );
    const r = await validate(bytes);
    expect(r.pdfActiveContent?.findings[0]).toMatchObject({
      token: "/Launch",
      ruleCode: "LAUNCH_ACTION",
      byteOffset: Buffer.from(bytes).indexOf("/Launch"),
    });
    expect(r.userMessage).not.toContain("/Launch");
  });
  it.each([
    "exe",
    "dll",
    "bat",
    "cmd",
    "com",
    "scr",
    "msi",
    "ps1",
    "vbs",
    "vbe",
    "js",
    "jar",
    "sh",
    "app",
    "apk",
    "pif",
    "lnk",
    "hta",
    "wsf",
  ])("blocks .%s in Unicode file specs", async (ext) => {
    const r = await validate(
      await fixture((doc) => {
        const stream = doc.context.register(
          doc.context.stream("fixture", { Type: "EmbeddedFile" }),
        );
        doc.context.register(
          doc.context.obj({
            Type: "Filespec",
            EF: { F: stream },
            F: text("notes.txt"),
            UF: PDFHexString.fromText("file." + ext.toUpperCase()),
          }),
        );
      }),
    );
    expect(r.errorCode).toBe("UNSUPPORTED_ACTIVE_CONTENT");
  });
  it("accepts a near-20 MB scan with a large undecoded Flate image", async () => {
    const bytes = await fixture((doc) => {
      const pixels = new Uint8Array(36_000_000);
      let state = 1234;
      for (let i = 0; i < 19_900_000; i++) {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
        pixels[i] = state >>> 24;
      }
      const img = doc.context.stream(zlibSync(pixels, { level: 1 }), {
        Type: "XObject",
        Subtype: "Image",
        Filter: "FlateDecode",
        Width: 4000,
        Height: 3000,
        ColorSpace: "DeviceRGB",
        BitsPerComponent: 8,
      });
      doc.getPage(0).node.setXObject(name("Scan"), doc.context.register(img));
      doc
        .getPage(0)
        .node.addContentStream(
          doc.context.register(
            doc.context.stream("q 600 0 0 450 0 0 cm /Scan Do Q"),
          ),
        );
    });
    expect(bytes.length).toBeGreaterThan(19_800_000);
    expect(bytes.length).toBeLessThanOrEqual(20_000_000);
    expect((await validate(bytes)).accepted).toBe(true);
  }, 15000);
  it("blocks excessive expansion of non-image streams", async () => {
    const bytes = await fixture((doc) => {
      doc.context.register(
        doc.context.flateStream(new Uint8Array(mbToBytes(17))),
      );
    });
    expect((await validate(bytes)).errorCode).toBe("RESOURCE_LIMIT_EXCEEDED");
  });
  it("preserves Unicode and extensions and drops bidi controls", () => {
    expect(FilenameSanitizer.sanitize("../પરીક્ષા.अभ्यास\u202e.pdf. ")).toBe(
      "પરીક્ષા.अभ्यास.pdf",
    );
    expect(FilenameSanitizer.sanitize("अ".repeat(180) + ".pdf")).toBe(
      "अ".repeat(146) + ".pdf",
    );
    expect(outputSizeLimit(limits.maxBatchSizeBytes)).toBe(62_500_000);
  });
  it.each(["merge-pdf", "split-pdf", "rotate-pdf", "compress-pdf"])(
    "uses the cleaned bytes through %s",
    async (toolId) => {
      const bytes = await fixture((doc) =>
        doc.attach(new Uint8Array([1, 2]), "notes.txt"),
      );
      const file = { id: "a", filename: "one.pdf", bytes };
      const result = await PDFProcessingRouter.execute(
        {
          toolId,
          jobId: "job",
          deviceLimits: limits,
          files: toolId === "merge-pdf" ? [file, { ...file, id: "b" }] : [file],
        },
        {
          mode: toolId === "split-pdf" ? "every-page" : "recommended",
          angle: 90,
        },
      );
      expect(result.success).toBe(true);
      for (const out of result.outputs) {
        const check = await validate(out.bytes, "strict");
        expect(check.accepted).toBe(true);
        expect(check.pdfActiveContent?.hasEmbeddedFiles).toBe(false);
      }
    },
  );
});

describe("Upload worker and validation messages", () => {
  async function startValidation() {
    const { validateInWorker } =
      await import("../../apps/web/src/lib/validation-worker-client");
    const worker = {
      postMessage: vi.fn(),
      terminate: vi.fn(),
      onmessage: vi.fn<(event: { data: unknown }) => void>(),
    };
    vi.stubGlobal(
      "Worker",
      class {
        constructor() {
          return worker;
        }
      },
    );
    const pending = validateInWorker({
      type: "VALIDATE_FILE",
      jobId: "one",
      deviceClass: "mobile",
      baseOrigin: "https://example.org",
      filename: "file.pdf",
      buffer: new ArrayBuffer(32),
      allowedFormats: ["pdf"],
      maxFileSizeBytes: mbToBytes(10),
    });
    return {
      worker,
      pending,
      ready: () => worker.onmessage({ data: { type: "VALIDATION_READY" } }),
    };
  }
  describe("validation worker timing", () => {
    beforeEach(() => {
      vi.useFakeTimers();
    });
    afterEach(() => {
      vi.unstubAllGlobals();
      vi.useRealTimers();
    });

    it("does not spend the 15 second validation budget loading the worker", async () => {
      const { worker, pending, ready } = await startValidation();
      vi.advanceTimersByTime(20_000);
      expect(worker.postMessage).not.toHaveBeenCalled();
      ready();
      expect(worker.postMessage).toHaveBeenCalledOnce();
      vi.advanceTimersByTime(14_999);
      expect(worker.terminate).not.toHaveBeenCalled();
      vi.advanceTimersByTime(1);
      expect((await pending).errorCode).toBe("PROCESSING_TIMEOUT");
      expect(worker.terminate).toHaveBeenCalledOnce();
    });
    it("terminates a stalled startup without transferring the file", async () => {
      const { worker, pending, ready } = await startValidation();
      vi.advanceTimersByTime(30_000);
      ready();
      expect((await pending).errorCode).toBe("WORKER_FAILURE");
      expect(worker.terminate).toHaveBeenCalledOnce();
      expect(worker.postMessage).not.toHaveBeenCalled();
    });
    it("accepts a matching response after a slow start and clears both timers", async () => {
      const { worker, pending, ready } = await startValidation();
      vi.advanceTimersByTime(19_000);
      ready();
      worker.onmessage({
        data: {
          type: "VALIDATION_RESULT",
          jobId: "one",
          payload: { accepted: true },
        },
      });
      expect((await pending).accepted).toBe(true);
      expect(vi.getTimerCount()).toBe(0);
      expect(worker.terminate).toHaveBeenCalledOnce();
    });
    it("never transfers the same file twice or extends the timeout for a duplicate ready message", async () => {
      const { worker, pending, ready } = await startValidation();
      ready();
      ready();
      expect((await pending).errorCode).toBe("WORKER_FAILURE");
      expect(worker.postMessage).toHaveBeenCalledOnce();
      expect(vi.getTimerCount()).toBe(0);
    });
  });
  it("uses calculated sizes in guidance for a large file", async () => {
    const r = await validate(new Uint8Array(mbToBytes(24)));
    expect(r.userMessage).toBe(
      "This file is 24 MB. Your device allows 20 MB. Try compressing it first.",
    );
  });
  it("enforces the 14,400 pt page boundary", async () => {
    for (const width of [14400, 14401]) {
      const result = await validate(
        await fixture((doc) => {
          doc.getPage(0).setSize(width, 200);
        }),
      );
      expect(result.accepted).toBe(width === 14400);
    }
  });
});
