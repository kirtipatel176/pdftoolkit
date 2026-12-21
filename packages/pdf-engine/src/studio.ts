import { PDFDocument, PDFNumber, PDFName, degrees, rgb } from "pdf-lib";
import type { DeviceProcessingLimits } from "@pdftoolkit/types";
import { PDFDocumentLoader } from "./core/pdf-loader";
import { PDFRenderingEngine } from "./rendering/pdf-renderer";
import { PDFOutputVerificationEngine } from "./validation/pdf-output-validator";
import { parsePageRanges } from "./validation/page-range-validator";
import { GLOBAL_PROCESSING_LIMITS } from "@pdftoolkit/config";
const pt = (n: number) => (n * 72) / 25.4;
export async function readDocument(
  file: File,
  limits: DeviceProcessingLimits,
  signal: AbortSignal,
) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const loaded = await PDFDocumentLoader.loadValidatedPdf(
    { id: "source", filename: file.name, bytes },
    limits,
    { signal },
  ).catch((e: Error & { code?: string; errorCode?: string }) => {
    if (/password|encrypt/i.test([e.code, e.errorCode, e.message].join(" ")))
      throw Error("This PDF requires a password to continue.");
    throw Error(
      /unsupported|unsafe|script|action/i.test(e.message)
        ? "This PDF contains a feature this tool cannot process."
        : "We couldn't open this file. Try downloading it again.",
    );
  });
  if (!loaded.pageCount || loaded.pageCount > limits.maxPdfPagesPerFile)
    throw Error(
      "Check the page count. This device supports up to " +
        limits.maxPdfPagesPerFile +
        " pages.",
    );
  const pages = loaded.doc.getPages().map((page) => {
    const { width, height } = page.getCropBox();
    const unit = page.node.get(PDFName.of("UserUnit"));
    const factor = unit instanceof PDFNumber ? unit.asNumber() : 1;
    const rotated = page.getRotation().angle % 180 !== 0;
    if (![width, height, factor].every((v) => Number.isFinite(v) && v > 0))
      throw Error("This PDF contains invalid page dimensions.");
    return {
      width: (rotated ? height : width) * factor,
      height: (rotated ? width : height) * factor,
    };
  });
  return { pages, bytes: loaded.decryptedBytes };
}
export async function thumbnail(
  input: Awaited<ReturnType<typeof readDocument>>,
  page: number,
) {
  const { width, height } = input.pages[page - 1]!;
  const url = await PDFRenderingEngine.renderThumbnailDataUrl(
    input.bytes,
    page,
    Math.min(3, 1200 / Math.max(width, height)),
  );
  if (!url) throw Error("We couldn't preview this page. Try another PDF.");
  return url;
}
async function finish(
  doc: PDFDocument,
  signal: AbortSignal,
  expectedPageCount: number,
) {
  signal.throwIfAborted();
  const bytes = await doc.save();
  signal.throwIfAborted();
  if (
    !bytes.length ||
    bytes.length > GLOBAL_PROCESSING_LIMITS.maxOutputSizeBytes
  )
    throw Error("The result exceeds the output size limit. Try fewer pages.");
  const result = await PDFOutputVerificationEngine.verifyPdfOutput({
    bytes,
    filename: "document.pdf",
    expectedPageCount,
    signal,
  });
  if (!result.valid)
    throw Error(
      "The generated PDF failed validation. Try a smaller file or different settings.",
    );
  return new Blob([bytes.slice()], { type: "application/pdf" });
}
export async function editDocument(
  bytes: Uint8Array,
  opts: {
    page: number;
    range: string;
    overlay?: Blob;
    before: boolean;
    count: number;
    paper?: number[];
    limit: number;
  },
  signal: AbortSignal,
) {
  const doc = await PDFDocument.load(bytes.slice());
  const expected = doc.getPageCount() + (opts.overlay ? 0 : opts.count);
  const page = doc.getPage(opts.page - 1);
  if (opts.overlay) {
    const pages = parsePageRanges(
      opts.range || String(opts.page),
      doc.getPageCount(),
    );
    if (!pages.valid || !pages.pages.length)
      throw Error(pages.error || "Choose a valid page range.");
    const graphic = await doc.embedPng(await opts.overlay.arrayBuffer());
    for (const n of pages.pages) {
      signal.throwIfAborted();
      const p = doc.getPage(n - 1);
      const { x, y, width: w, height: h } = p.getCropBox();
      const angle = ((p.getRotation().angle % 360) + 360) % 360;
      const W = angle % 180 ? h : w,
        H = angle % 180 ? w : h;
      const scale = Math.min(W / graphic.width, H / graphic.height);
      // Centre the same overlay on mixed page sizes without stretching the mark.
      const dx = (W - graphic.width * scale) / 2,
        dy = (H - graphic.height * scale) / 2;
      const [left, bottom] =
        angle === 90
          ? [w - dy, dx]
          : angle === 180
            ? [w - dx, h - dy]
            : angle === 270
              ? [dy, h - dx]
              : [dx, dy];
      p.drawImage(graphic, {
        x: x + left!,
        y: y + bottom!,
        width: graphic.width * scale,
        height: graphic.height * scale,
        rotate: degrees(angle),
      });
    }
  } else {
    if (
      !Number.isInteger(opts.count) ||
      opts.count < 1 ||
      doc.getPageCount() + opts.count > opts.limit
    )
      throw Error(
        "Choose a positive number of pages within the " +
          opts.limit +
          " page limit.",
      );
    const size = opts.paper?.map(pt) ?? [page.getWidth(), page.getHeight()];
    for (let i = 0; i < opts.count; i++) {
      const blank = doc.insertPage(opts.page - (opts.before ? 1 : 0) + i, [
        size[0]!,
        size[1]!,
      ]);
      if (!opts.paper) blank.setRotation(page.getRotation());
    }
  }
  return finish(doc, signal, expected);
}
export async function photoSheet(
  image: Blob,
  plan: {
    width: number;
    height: number;
    gap: number;
    w: number;
    h: number;
    rows: number;
    cols: number;
    count: number;
  },
  guides: boolean,
  signal: AbortSignal,
) {
  if (!plan.count || plan.count > 250)
    throw Error(
      "Fit 1–250 photos on a sheet. Check the photo size and margins.",
    );
  const doc = await PDFDocument.create();
  const page = doc.addPage([pt(plan.w), pt(plan.h)]);
  const data = await image.arrayBuffer();
  const photo =
    image.type === "image/png"
      ? await doc.embedPng(data)
      : await doc.embedJpg(data);
  const { cols, rows, width, height, gap } = plan;
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      const box = {
        x: pt(
          (plan.w - cols * width - (cols - 1) * gap) / 2 + i * (width + gap),
        ),
        y: pt(
          (plan.h - rows * height - (rows - 1) * gap) / 2 + j * (height + gap),
        ),
        width: pt(width),
        height: pt(height),
      };
      page.drawImage(photo, box);
      if (guides)
        page.drawRectangle({
          ...box,
          borderWidth: 0.3,
          borderColor: rgb(0.5, 0.5, 0.5),
          borderDashArray: [2, 2],
        });
    }
  return finish(doc, signal, 1);
}
export async function picturesToPdf(
  images: HTMLImageElement[],
  paper: number[],
  margin: number,
  signal: AbortSignal,
) {
  const doc = await PDFDocument.create();
  for (const img of images) {
    signal.throwIfAborted();
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.95),
    );
    canvas.width = canvas.height = 0;
    if (!blob)
      throw Error("Unable to prepare this photo. Reduce its dimensions.");
    const photo = await doc.embedJpg(await blob.arrayBuffer());
    const w = pt(paper[0]!),
      h = pt(paper[1]!);
    const scale = Math.min(
      (w - 2 * pt(margin)) / photo.width,
      (h - 2 * pt(margin)) / photo.height,
    );
    if (scale <= 0) throw Error("Reduce the page margin.");
    const width = photo.width * scale,
      height = photo.height * scale;
    doc.addPage([w, h]).drawImage(photo, {
      x: (w - width) / 2,
      y: (h - height) / 2,
      width,
      height,
    });
  }
  return finish(doc, signal, images.length);
}
