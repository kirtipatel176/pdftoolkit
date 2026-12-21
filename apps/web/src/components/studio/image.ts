import {
  ImageValidationEngine,
  SignatureValidator,
} from "@pdftoolkit/validation-engine";
import { GLOBAL_PROCESSING_LIMITS } from "@pdftoolkit/config";
import type { DeviceProcessingLimits } from "@pdftoolkit/types";

export const memoryError =
  "This image is too large for your device to process safely.";
const damaged = "We couldn't open this file. Try downloading it again.";
export function bounds(w: number, h: number, mp: number) {
  if (![w, h].every((n) => Number.isInteger(n) && n > 0))
    throw Error("Enter a positive width and height.");
  if (w * h > mp * 1e6 || Math.max(w, h) > 12000) throw Error(memoryError);
}
export async function loadImage(url: string) {
  const image = new Image();
  if (typeof image.decode === "function") {
    image.src = url;
    await image.decode();
  } else {
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(Error(damaged));
      image.src = url;
    });
  }
  if (!image.naturalWidth || !image.naturalHeight) throw Error(damaged);
  return image;
}
export async function decode(file: Blob) {
  const url = URL.createObjectURL(file);
  try {
    return await loadImage(url);
  } catch {
    throw Error(damaged);
  } finally {
    URL.revokeObjectURL(url);
  }
}
export async function readPicture(
  file: File,
  limits: DeviceProcessingLimits,
  remaining = limits.maxImageMegapixels * 1e6,
) {
  if (!file.size)
    throw Error("This file is empty. Please select another file.");
  if (file.size > limits.maxImageFileSizeBytes)
    throw Error("Your file exceeds the permitted upload size.");
  const ext = file.name.split(".").pop()?.toLowerCase().replace("jpeg", "jpg");
  if (ext !== "jpg" && ext !== "png" && ext !== "webp")
    throw Error("Please select a JPG, PNG or WebP image.");
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (SignatureValidator.inspect(bytes, file.name).detectedExtension !== ext)
    throw Error(
      "The image data does not match its extension. Export a fresh copy.",
    );
  const check = ImageValidationEngine.validate(bytes, ext, {
    maxMegapixels: limits.maxImageMegapixels,
  });
  if (
    check.width * check.height > remaining ||
    check.width > 12000 ||
    check.height > 12000
  )
    throw Error(memoryError);
  if (!check.valid) throw Error(damaged);
  // Native decoding applies EXIF orientation once, before crop coordinates are calculated.
  const image = await decode(file);
  bounds(image.naturalWidth, image.naturalHeight, remaining / 1e6);
  return image;
}
export type Frame = { x: number; y: number; zoom: number; angle: number };
export const initialFrame: Frame = { x: 0, y: 0, zoom: 100, angle: 0 };
export const defaults = {
  width: 413,
  height: 531,
  unit: "px" as "px" | "mm" | "cm" | "in",
  dpi: 300,
  locked: true,
  format: "jpg",
  quality: 95,
  min: 0,
  max: 0,
  background: "#ffffff",
  transparent: false,
  padding: 0,
  brightness: 100,
  contrast: 100,
  layout: "Grid",
  gap: 8,
  cell: 480,
  flipX: false,
  flipY: false,
  intensity: 100,
  text: "",
  font: "sans-serif",
  align: "center" as CanvasTextAlign,
  colour: "#111827",
  opacity: 100,
  markX: 50,
  markY: 50,
  markWidth: 35,
  rotation: 0,
  method: "Text",
  page: 1,
  range: "",
  count: 1,
  before: true,
  paper: "A4" as "A4" | "Letter" | "5 × 7 in" | "4 × 6 in",
  match: true,
  margin: 5,
  spacing: 2,
  guides: true,
};
export type Settings = typeof defaults;
export function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  if (!c.getContext("2d")) throw Error(memoryError);
  return c;
}
export function mark(
  c: HTMLCanvasElement,
  s: Settings,
  asset?: HTMLImageElement | HTMLCanvasElement,
) {
  const ctx = c.getContext("2d")!;
  ctx.save();
  ctx.translate((c.width * s.markX) / 100, (c.height * s.markY) / 100);
  ctx.rotate((s.rotation * Math.PI) / 180);
  ctx.globalAlpha = s.opacity / 100;
  const width = (c.width * s.markWidth) / 100;
  if (s.method === "Text" && s.text.trim()) {
    ctx.textAlign = s.align;
    ctx.textBaseline = "middle";
    ctx.fillStyle = s.colour;
    ctx.font = "100px " + s.font;
    const scale = width / Math.max(1, ctx.measureText(s.text).width);
    ctx.scale(scale, scale);
    ctx.fillText(s.text, 0, 0);
  } else if (asset && s.method !== "Text") {
    const height = (asset.height / asset.width) * width;
    ctx.drawImage(asset, -width / 2, -height / 2, width, height);
  }
  ctx.restore();
}
export function render(
  id: string,
  images: HTMLImageElement[],
  frames: Frame[],
  s: Settings,
  w: number,
  h: number,
  mp: number,
  asset?: HTMLImageElement,
  contain = false,
) {
  const collage = id === "photo-collage-maker",
    grid = collage || id === "merge-images";
  const cols =
    s.layout === "Row"
      ? images.length
      : s.layout === "Column"
        ? 1
        : Math.ceil(Math.sqrt(images.length));
  const rows = Math.ceil(images.length / cols);
  if (grid) {
    w = cols * s.cell + (cols - 1) * s.gap;
    h = rows * s.cell + (rows - 1) * s.gap;
  }
  bounds(w, h, mp);
  const c = canvas(w, h),
    ctx = c.getContext("2d")!;
  if (!s.transparent || s.format === "jpg") {
    ctx.fillStyle = s.background;
    ctx.fillRect(0, 0, w, h);
  }
  images.forEach((img, i) => {
    const f = frames[i] ?? initialFrame;
    const cw = grid ? s.cell : w,
      ch = grid ? s.cell : h;
    const x = grid ? (i % cols) * (s.cell + s.gap) : 0,
      y = grid ? Math.floor(i / cols) * (s.cell + s.gap) : 0;
    const pad = (Math.min(cw, ch) * s.padding) / 100;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x + pad, y + pad, cw - 2 * pad, ch - 2 * pad);
    ctx.clip();
    ctx.translate(x + cw * (0.5 + f.x / 100), y + ch * (0.5 + f.y / 100));
    ctx.scale(s.flipX ? -1 : 1, s.flipY ? -1 : 1);
    const angle = (f.angle * Math.PI) / 180;
    ctx.rotate(angle);
    const a = Math.abs(Math.cos(angle)),
      b = Math.abs(Math.sin(angle));
    const iw = img.naturalWidth,
      ih = img.naturalHeight;
    const fit = Math.min(
      (cw - 2 * pad) / (iw * a + ih * b),
      (ch - 2 * pad) / (ih * a + iw * b),
    );
    const cover = Math.max((cw * a + ch * b) / iw, (ch * a + cw * b) / ih);
    const scale =
      ((contain || id === "merge-images" ? fit : cover) * f.zoom) / 100;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(
      img,
      (-iw * scale) / 2,
      (-ih * scale) / 2,
      iw * scale,
      ih * scale,
    );
    ctx.restore();
  });
  // Pixel math works on Safari versions without CanvasRenderingContext2D.filter.
  if (id === "grayscale-image" || s.brightness !== 100 || s.contrast !== 100) {
    const mix = id === "grayscale-image" ? s.intensity / 100 : 0;
    for (let y = 0; y < h; y += 128) {
      const data = ctx.getImageData(0, y, w, Math.min(h - y, 128)),
        d = data.data;
      for (let i = 0; i < d.length; i += 4) {
        const grey = 0.2126 * d[i]! + 0.7152 * d[i + 1]! + 0.0722 * d[i + 2]!;
        for (let j = i; j < i + 3; j++)
          d[j] =
            ((((d[j]! * (1 - mix) + grey * mix) * s.brightness) / 100 - 128) *
              s.contrast) /
              100 +
            128;
      }
      ctx.putImageData(data, 0, y);
    }
  }
  if (id === "watermark-image" || id === "add-text-to-image") mark(c, s, asset);
  return c;
}
export function toBlob(c: HTMLCanvasElement, format = "png", quality = 100) {
  return new Promise<Blob>((resolve, reject) =>
    c.toBlob(
      (b) => (b?.size ? resolve(b) : reject(Error(memoryError))),
      format === "jpg" ? "image/jpeg" : "image/png",
      quality / 100,
    ),
  );
}
// Canvas encoders normally emit 96 dpi. Write JFIF density or a PNG pHYs chunk.
export function resolution(bytes: Uint8Array, dpi: number) {
  if (!Number.isInteger(dpi) || dpi < 1 || dpi > 2400)
    throw Error("Choose a whole resolution between 1 and 2400 DPI.");
  if (bytes[0] === 255) {
    let out = bytes;
    if (
      bytes[3] !== 224 ||
      String.fromCharCode(...bytes.slice(6, 10)) !== "JFIF"
    ) {
      out = new Uint8Array(bytes.length + 18);
      out.set([255, 216, 255, 224, 0, 16, 74, 70, 73, 70, 0, 1, 1]);
      out.set(bytes.subarray(2), 20);
    }
    out[13] = 1;
    const view = new DataView(out.buffer, out.byteOffset);
    view.setUint16(14, dpi);
    view.setUint16(16, dpi);
    return out;
  }
  const chunk = new Uint8Array(21),
    view = new DataView(chunk.buffer);
  chunk.set([0, 0, 0, 9, 112, 72, 89, 115]);
  view.setUint32(8, Math.round(dpi / 0.0254));
  view.setUint32(12, view.getUint32(8));
  chunk[16] = 1;
  let crc = -1;
  for (const value of chunk.subarray(4, 17)) {
    crc ^= value;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  view.setUint32(17, ~crc);
  const data = new DataView(bytes.buffer, bytes.byteOffset);
  for (let i = 33; i + 12 <= bytes.length; i += 12 + data.getUint32(i)) {
    if (data.getUint32(i + 4) === 0x70485973 && data.getUint32(i) === 9) {
      bytes.set(chunk, i);
      return bytes;
    }
    if (data.getUint32(i + 4) === 0x49444154) break;
  }
  const out = new Uint8Array(bytes.length + 21);
  out.set(bytes.subarray(0, 33));
  out.set(chunk, 33);
  out.set(bytes.subarray(33), 54);
  return out;
}
export async function encode(
  c: HTMLCanvasElement,
  s: Settings,
  signal: AbortSignal,
  physical: boolean,
) {
  const candidate = async (q: number) => {
    signal.throwIfAborted();
    const raw = await toBlob(c, s.format, q);
    const blob = physical
      ? new Blob(
          [resolution(new Uint8Array(await raw.arrayBuffer()), s.dpi).slice()],
          { type: raw.type },
        )
      : raw;
    signal.throwIfAborted();
    return blob;
  };
  let best = await candidate(s.quality);
  const cap = s.max * 1000;
  if (s.format === "jpg" && cap && best.size > cap) {
    let lo = 12,
      hi = s.quality - 1;
    while (lo <= hi) {
      const q = Math.floor((lo + hi) / 2),
        b = await candidate(q);
      if (b.size <= cap) {
        // Encoders occasionally produce fewer bytes at the next quality step.
        // Keep an in-range candidate if the higher-quality one misses the minimum.
        if (best.size > cap || b.size >= s.min * 1000 || b.size > best.size)
          best = b;
        lo = q + 1;
      } else {
        if (best.size > cap && b.size < best.size) best = b;
        hi = q - 1;
      }
    }
  }
  if (best.size > GLOBAL_PROCESSING_LIMITS.maxOutputSizeBytes)
    throw Error(memoryError);
  const ext = s.format === "jpg" ? "jpg" : "png";
  if (
    SignatureValidator.inspect(
      new Uint8Array(await best.arrayBuffer()),
      "result." + ext,
    ).detectedExtension !== ext
  )
    throw Error("The browser could not export this format.");
  signal.throwIfAborted();
  const image = await decode(best);
  signal.throwIfAborted();
  if (image.naturalWidth !== c.width || image.naturalHeight !== c.height)
    throw Error("Check the dimensions and try again.");
  return { blob: best, image };
}

// Estimate the bounding box only. The output always samples the unmodified original.
export function frameInk(img: HTMLImageElement, w: number, h: number): Frame {
  const ratio = Math.min(
    1,
    1500 / Math.max(img.naturalWidth, img.naturalHeight),
  );
  const W = Math.max(1, Math.round(img.naturalWidth * ratio)),
    H = Math.max(1, Math.round(img.naturalHeight * ratio));
  const c = canvas(W, H),
    ctx = c.getContext("2d")!;
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, W, H);
  ctx.drawImage(img, 0, 0, W, H);
  const data = ctx.getImageData(0, 0, W, H).data;
  let left = W,
    right = -1,
    top = H,
    bottom = -1;
  for (let i = 0; i < data.length; i += 4) {
    if (Math.min(data[i]!, data[i + 1]!, data[i + 2]!) >= 242) continue;
    const x = (i / 4) % W,
      y = Math.floor(i / 4 / W);
    left = Math.min(x, left);
    right = Math.max(x, right);
    top = Math.min(y, top);
    bottom = Math.max(y, bottom);
  }
  if (right < left || bottom < top)
    throw Error(
      "Your signature may be difficult to read. Please review the preview.",
    );
  const fit = Math.min(w / W, h / H);
  const scale = Math.min(
    6 * fit,
    (0.94 * w) / (right - left + 2),
    (0.94 * h) / (bottom - top + 2),
  );
  const x = ((W - 1 - right - left) * scale * 50) / w,
    y = ((H - 1 - bottom - top) * scale * 50) / h;
  if (
    !Number.isFinite(x + y + scale) ||
    Math.max(Math.abs(x), Math.abs(y)) > 100
  )
    throw Error("Centre the signature manually before adjusting zoom.");
  return {
    angle: 0,
    zoom: Math.floor((100 * scale) / fit),
    x: Math.round(x),
    y: Math.round(y),
  };
}
