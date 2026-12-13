import path from "node:path";
import { createRequire } from "node:module";
import { describe, it, expect } from "vitest";
import { DEVICE_PROCESSING_LIMITS, kbToBytes, mbToBytes } from "@pdftoolkit/config";
import {
  ImageProcessingRouter,
  computeResizeDimensions,
  encodeIndexedPng,
  encodeLosslessRgbaPng,
  normalizeCropRegion,
  parseJpegExifOrientation,
  stripPngAncillaryChunks,
  type DecodedImageHandle,
  type ImageCodec,
  type ImageEncodeParams,
  type ImageFormat,
} from "@pdftoolkit/image-engine";
import { ImageValidationEngine } from "@pdftoolkit/validation-engine";

const require = createRequire(import.meta.url);
const napiCanvas = require(path.resolve(
  process.cwd(),
  "node_modules/.pnpm/@napi-rs+canvas@1.2.1/node_modules/@napi-rs/canvas/index.js"
)) as typeof import("@napi-rs/canvas");

class NodeCanvasTestCodec implements ImageCodec {
  async decode(
    bytes: Uint8Array,
    format: ImageFormat,
    options?: { orientation?: number; hasAlpha?: boolean; isAnimated?: boolean }
  ): Promise<DecodedImageHandle> {
    const img = await napiCanvas.loadImage(Buffer.from(bytes));
    return {
      width: img.width,
      height: img.height,
      sourceFormat: format,
      orientation: options?.orientation ?? 1,
      hasAlpha: options?.hasAlpha ?? format !== "jpg",
      isAnimated: options?.isAnimated ?? false,
      close() {},
      // @ts-expect-error attach raw loaded image for encode
      _img: img,
    };
  }

  async encode(params: ImageEncodeParams): Promise<Uint8Array> {
    const handle = params.handle as DecodedImageHandle & {
      _img: Awaited<ReturnType<typeof napiCanvas.loadImage>>;
    };
    const w = Math.max(1, Math.round(params.width));
    const h = Math.max(1, Math.round(params.height));
    const crop = params.crop ?? {
      x: 0,
      y: 0,
      width: handle.width,
      height: handle.height,
    };
    const canvas = napiCanvas.createCanvas(w, h);
    const ctx = canvas.getContext("2d");

    if (params.targetFormat === "jpg") {
      ctx.fillStyle = params.backgroundColor || "#FFFFFF";
      ctx.fillRect(0, 0, w, h);
    }

    let sx = crop.x;
    let sy = crop.y;
    let sw = crop.width;
    let sh = crop.height;
    if (params.fitMode === "cover" && sw > 0 && sh > 0) {
      const srcAspect = sw / sh;
      const dstAspect = w / h;
      if (srcAspect > dstAspect) {
        const newSw = sw * (dstAspect / srcAspect);
        sx += (sw - newSw) / 2;
        sw = newSw;
      } else if (srcAspect < dstAspect) {
        const newSh = sh * (srcAspect / dstAspect);
        sy += (sh - newSh) / 2;
        sh = newSh;
      }
    }

    ctx.drawImage(handle._img, sx, sy, sw, sh, 0, 0, w, h);

    if (params.targetFormat === "png" && params.pngStrategy === "color-reduction") {
      const imgData = ctx.getImageData(0, 0, w, h);
      return encodeIndexedPng(imgData.data, w, h, params.pngColorCount ?? 256);
    }

    const q = Math.min(1, Math.max(0.05, (params.quality ?? 85) / 100));
    if (params.targetFormat === "jpg") {
      return new Uint8Array(canvas.toBuffer("image/jpeg", Math.round(q * 100)));
    }
    if (params.targetFormat === "webp") {
      return new Uint8Array(canvas.toBuffer("image/webp", Math.round(q * 100)));
    }
    const raw = new Uint8Array(canvas.toBuffer("image/png"));
    return params.stripMetadata !== false ? stripPngAncillaryChunks(raw) : raw;
  }
}

function makeSampleImage(
  format: ImageFormat,
  width = 320,
  height = 240,
  transparent = false
): Uint8Array {
  const canvas = napiCanvas.createCanvas(width, height);
  const ctx = canvas.getContext("2d");
  if (!transparent) {
    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(0, 0, width, height);
  }
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 === 0 ? "#E50909" : "#2563EB";
    ctx.fillRect(
      (i * 23) % width,
      (i * 19) % height,
      Math.max(20, Math.floor(width / 4)),
      Math.max(20, Math.floor(height / 4))
    );
  }
  if (format === "jpg") return new Uint8Array(canvas.toBuffer("image/jpeg", 92));
  if (format === "webp") return new Uint8Array(canvas.toBuffer("image/webp", 90));
  return new Uint8Array(canvas.toBuffer("image/png"));
}

function makeExifJpeg(orientation: number, littleEndian: boolean): Uint8Array {
  const app1Len = 14 + 2 + 12 + 4; // Exif\0\0 + TIFF hdr(8) + IFD count(2) + 1 entry(12) + next(4)
  const buf = new Uint8Array(2 + 2 + app1Len + 13);
  buf[0] = 0xff;
  buf[1] = 0xd8;
  buf[2] = 0xff;
  buf[3] = 0xe1;
  buf[4] = (app1Len >> 8) & 0xff;
  buf[5] = app1Len & 0xff;
  // "Exif\0\0"
  buf.set([0x45, 0x78, 0x69, 0x66, 0x00, 0x00], 6);
  const tiff = 12;
  buf[tiff] = littleEndian ? 0x49 : 0x4d;
  buf[tiff + 1] = littleEndian ? 0x49 : 0x4d;
  if (littleEndian) {
    buf[tiff + 2] = 0x2a;
    buf[tiff + 4] = 0x08;
    buf[tiff + 8] = 0x01; // 1 entry
    buf[tiff + 10] = 0x12; // tag 0x0112
    buf[tiff + 11] = 0x01;
    buf[tiff + 18] = orientation;
  } else {
    buf[tiff + 3] = 0x2a;
    buf[tiff + 7] = 0x08;
    buf[tiff + 9] = 0x01;
    buf[tiff + 10] = 0x01;
    buf[tiff + 11] = 0x12;
    buf[tiff + 19] = orientation;
  }
  return buf;
}

describe("Phase 6 Image Engine: Codecs, EXIF, Quantizer & Security", () => {
  const codec = new NodeCanvasTestCodec();

  it("parses JPEG EXIF orientation tags in both little-endian and big-endian TIFF headers", () => {
    expect(parseJpegExifOrientation(makeExifJpeg(6, true))).toBe(6);
    expect(parseJpegExifOrientation(makeExifJpeg(8, false))).toBe(8);
    expect(parseJpegExifOrientation(makeSampleImage("jpg"))).toBe(1);
  });

  it("encodes indexed PNG-8 with transparency and strips ancillary PNG metadata chunks", () => {
    const rgba = new Uint8ClampedArray(64 * 64 * 4);
    for (let i = 0; i < 64 * 64; i++) {
      rgba[i * 4] = i % 2 === 0 ? 229 : 37;
      rgba[i * 4 + 1] = i % 2 === 0 ? 9 : 99;
      rgba[i * 4 + 2] = i % 2 === 0 ? 9 : 235;
      rgba[i * 4 + 3] = i < 2048 ? 128 : 255;
    }

    const indexed = encodeIndexedPng(rgba, 64, 64, 32);
    const full = encodeLosslessRgbaPng(rgba, 64, 64);
    expect(indexed.length).toBeLessThan(full.length);

    const check = ImageValidationEngine.validate(indexed, "png");
    expect(check.valid).toBe(true);
    expect(check.width).toBe(64);
    expect(check.height).toBe(64);
    expect(check.hasTransparency).toBe(true);

    // Inject a fake tEXt chunk before IEND and confirm stripping removes it
    const textPayload = new TextEncoder().encode("Comment\0PrivateGPS=37.77,-122.41");
    const textChunk = new Uint8Array(12 + textPayload.length);
    textChunk[3] = textPayload.length;
    textChunk.set(new TextEncoder().encode("tEXt"), 4);
    textChunk.set(textPayload, 8);

    const beforeIend = indexed.slice(0, indexed.length - 12);
    const iend = indexed.slice(indexed.length - 12);
    const withMeta = new Uint8Array(beforeIend.length + textChunk.length + iend.length);
    withMeta.set(beforeIend, 0);
    withMeta.set(textChunk, beforeIend.length);
    withMeta.set(iend, beforeIend.length + textChunk.length);

    const stripped = stripPngAncillaryChunks(withMeta);
    expect(stripped.length).toBe(indexed.length);
    expect(new TextDecoder().decode(stripped)).not.toContain("PrivateGPS");
  });

  it("compresses JPG, PNG, and WebP images and supports Target File Size with honest limitation reporting", async () => {
    const jpg = makeSampleImage("jpg", 640, 480);
    const recRes = await ImageProcessingRouter.execute(
      {
        jobId: "comp-1",
        toolId: "compress-image",
        files: [{ id: "1", filename: "photo.jpg", bytes: jpg }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
        codec,
      },
      { mode: "recommended", quality: 80, stripMetadata: true }
    );
    expect(recRes.success).toBe(true);
    expect(recRes.outputs[0]?.format).toBe("jpg");
    expect(recRes.generatedTotalBytes).toBeLessThan(jpg.length);

    const targetRes = await ImageProcessingRouter.execute(
      {
        jobId: "comp-2",
        toolId: "compress-image",
        files: [{ id: "1", filename: "photo.jpg", bytes: jpg }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
        codec,
      },
      {
        mode: "target-size",
        quality: 80,
        targetSizeBytes: kbToBytes(15),
        allowDimensionScaling: true,
      }
    );
    expect(targetRes.success).toBe(true);
    expect(targetRes.targetAchieved).toBe(true);
    expect(targetRes.generatedTotalBytes).toBeLessThanOrEqual(kbToBytes(15));

    // Unreachable tiny target without dimension scaling reports targetAchieved: false honestly
    const png = makeSampleImage("png", 800, 600);
    const unreachable = await ImageProcessingRouter.execute(
      {
        jobId: "comp-3",
        toolId: "compress-image",
        files: [{ id: "1", filename: "graphic.png", bytes: png }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
        codec,
      },
      {
        mode: "target-size",
        quality: 80,
        targetSizeBytes: kbToBytes(10),
        allowDimensionScaling: false,
      }
    );
    expect(unreachable.success).toBe(true);
    if (unreachable.generatedTotalBytes > kbToBytes(10)) {
      expect(unreachable.targetAchieved).toBe(false);
      expect(unreachable.warnings.length).toBeGreaterThan(0);
    }
  });

  it("resizes images accurately across pixels, percentage, fit, fill, and preventUpscaling", async () => {
    expect(
      computeResizeDimensions({
        sourceWidth: 1000,
        sourceHeight: 500,
        settings: {
          mode: "pixels",
          width: 400,
          lockAspectRatio: true,
          preventUpscaling: true,
        },
      })
    ).toEqual({ width: 400, height: 200, fitMode: "stretch" });

    expect(
      computeResizeDimensions({
        sourceWidth: 400,
        sourceHeight: 300,
        settings: {
          mode: "pixels",
          width: 1200,
          height: 900,
          lockAspectRatio: true,
          preventUpscaling: true,
        },
      })
    ).toEqual({ width: 400, height: 300, fitMode: "stretch" });

    const jpg = makeSampleImage("jpg", 400, 200);
    const res = await ImageProcessingRouter.execute(
      {
        jobId: "res-1",
        toolId: "resize-image",
        files: [{ id: "1", filename: "banner.jpg", bytes: jpg }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
        codec,
      },
      {
        mode: "percentage",
        percentage: 50,
        lockAspectRatio: true,
        preventUpscaling: true,
      }
    );
    expect(res.success).toBe(true);
    expect(res.outputDimensions).toEqual({ width: 200, height: 100 });
  });

  it("crops images cleanly and rejects invalid out-of-bounds crop rectangles", async () => {
    expect(() =>
      normalizeCropRegion(200, 200, { x: 150, y: 150, width: 100, height: 100 })
    ).toThrow();

    const png = makeSampleImage("png", 300, 200, true);
    const res = await ImageProcessingRouter.execute(
      {
        jobId: "crop-1",
        toolId: "crop-image",
        files: [{ id: "1", filename: "shot.png", bytes: png }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
        codec,
      },
      { x: 50, y: 40, width: 120, height: 90 }
    );
    expect(res.success).toBe(true);
    expect(res.outputDimensions).toEqual({ width: 120, height: 90 });
    expect(res.outputs[0]?.format).toBe("png");
  });

  it("executes all 6 P0 format conversions and produces batch ZIP bundles", async () => {
    const jpg = makeSampleImage("jpg", 200, 150);
    const transparentPng = makeSampleImage("png", 200, 150, true);
    const webp = makeSampleImage("webp", 200, 150, true);

    const cases: Array<{
      toolId:
        | "jpg-to-png"
        | "png-to-jpg"
        | "webp-to-jpg"
        | "webp-to-png"
        | "jpg-to-webp"
        | "png-to-webp";
      input: Uint8Array;
      filename: string;
      expected: ImageFormat;
    }> = [
      { toolId: "jpg-to-png", input: jpg, filename: "a.jpg", expected: "png" },
      { toolId: "png-to-jpg", input: transparentPng, filename: "b.png", expected: "jpg" },
      { toolId: "webp-to-jpg", input: webp, filename: "c.webp", expected: "jpg" },
      { toolId: "webp-to-png", input: webp, filename: "d.webp", expected: "png" },
      { toolId: "jpg-to-webp", input: jpg, filename: "e.jpg", expected: "webp" },
      { toolId: "png-to-webp", input: transparentPng, filename: "f.png", expected: "webp" },
    ];

    for (const c of cases) {
      const res = await ImageProcessingRouter.execute(
        {
          jobId: `conv-${c.toolId}`,
          toolId: c.toolId,
          files: [{ id: "1", filename: c.filename, bytes: c.input }],
          deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
          codec,
        },
        {
          targetFormat: c.expected,
          quality: 85,
          backgroundColor: "#FFFFFF",
          maintainDimensions: true,
          stripMetadata: true,
        }
      );
      expect(res.success, `Failed ${c.toolId}: ${res.errorMessage}`).toBe(true);
      expect(res.outputs[0]?.format).toBe(c.expected);
      expect(res.outputDimensions).toEqual({ width: 200, height: 150 });
    }

    // Batch JPG -> WebP creates a valid ZIP bundle
    const batchRes = await ImageProcessingRouter.execute(
      {
        jobId: "conv-batch",
        toolId: "jpg-to-webp",
        files: [
          { id: "1", filename: "one.jpg", bytes: jpg },
          { id: "2", filename: "two.jpg", bytes: jpg },
        ],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
        codec,
      },
      {
        targetFormat: "webp",
        quality: 80,
        backgroundColor: "#FFFFFF",
        maintainDimensions: true,
        stripMetadata: true,
      }
    );
    expect(batchRes.success).toBe(true);
    expect(batchRes.outputs).toHaveLength(2);
    expect(batchRes.zipBundle?.format).toBe("zip");
  });

  it("rejects malicious SVG payloads, corrupted files, and mismatched formats", async () => {
    const svgXss = new TextEncoder().encode("<svg onload=alert(1)></svg>");
    const svgRes = await ImageProcessingRouter.execute(
      {
        jobId: "sec-svg",
        toolId: "compress-image",
        files: [{ id: "1", filename: "evil.png", bytes: svgXss }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
        codec,
      },
      { mode: "recommended", quality: 80 }
    );
    expect(svgRes.success).toBe(false);

    const png = makeSampleImage("png", 100, 100);
    const wrongFormat = await ImageProcessingRouter.execute(
      {
        jobId: "sec-mismatch",
        toolId: "jpg-to-png",
        files: [{ id: "1", filename: "spoofed.jpg", bytes: png }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
        codec,
      },
      {
        targetFormat: "png",
        quality: 90,
        backgroundColor: "#FFFFFF",
        maintainDimensions: true,
        stripMetadata: true,
      }
    );
    expect(wrongFormat.success).toBe(false);
    expect(wrongFormat.errorCode).toBe("UNSUPPORTED_FORMAT");

    const corruptRes = await ImageProcessingRouter.execute(
      {
        jobId: "sec-corrupt",
        toolId: "resize-image",
        files: [
          {
            id: "1",
            filename: "broken.jpg",
            bytes: new Uint8Array([0xff, 0xd8, 0xff, 0x00, 0x01]),
          },
        ],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
        codec,
      },
      {
        mode: "pixels",
        width: 100,
        height: 100,
        lockAspectRatio: true,
        preventUpscaling: true,
      }
    );
    expect(corruptRes.success).toBe(false);
    expect(mbToBytes(20)).toBe(20_000_000);
  });
});
