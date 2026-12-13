import { zlibSync } from "fflate";

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = (CRC_TABLE[(c ^ (bytes[i] ?? 0)) & 0xff] ?? 0) ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  const len = data.length;
  out[0] = (len >>> 24) & 0xff;
  out[1] = (len >>> 16) & 0xff;
  out[2] = (len >>> 8) & 0xff;
  out[3] = len & 0xff;
  for (let i = 0; i < 4; i++) {
    out[4 + i] = type.charCodeAt(i);
  }
  out.set(data, 8);
  const crc = crc32(out.subarray(4, 8 + len));
  out[8 + len] = (crc >>> 24) & 0xff;
  out[9 + len] = (crc >>> 16) & 0xff;
  out[10 + len] = (crc >>> 8) & 0xff;
  out[11 + len] = crc & 0xff;
  return out;
}

function concatPng(chunks: readonly Uint8Array[]): Uint8Array {
  const sig = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const total = sig.length + chunks.reduce((s, c) => s + c.length, 0);
  const out = new Uint8Array(total);
  out.set(sig, 0);
  let offset = sig.length;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.length;
  }
  return out;
}

interface ColorEntry {
  r: number;
  g: number;
  b: number;
  a: number;
  count: number;
}

function quantizeColors(
  rgba: Uint8ClampedArray,
  maxColors: number
): { palette: Array<[number, number, number, number]>; mapPixel: (r: number, g: number, b: number, a: number) => number } {
  const targetColors = Math.max(2, Math.min(256, Math.round(maxColors)));
  // Sample histogram quantized to 5 bits per channel (32x32x32x16 buckets) for speed
  const buckets = new Map<number, ColorEntry>();
  const pixelCount = Math.floor(rgba.length / 4);
  const stride = pixelCount > 250_000 ? Math.ceil(pixelCount / 250_000) : 1;

  for (let p = 0; p < pixelCount; p += stride) {
    const i = p * 4;
    const r = rgba[i] ?? 0;
    const g = rgba[i + 1] ?? 0;
    const b = rgba[i + 2] ?? 0;
    const a = rgba[i + 3] ?? 255;
    const key =
      ((r >> 3) << 15) | ((g >> 3) << 10) | ((b >> 3) << 5) | (a >> 4);
    const existing = buckets.get(key);
    if (existing) {
      existing.r += r;
      existing.g += g;
      existing.b += b;
      existing.a += a;
      existing.count += 1;
    } else {
      buckets.set(key, { r, g, b, a, count: 1 });
    }
  }

  let entries: ColorEntry[] = [];
  for (const e of buckets.values()) {
    entries.push({
      r: Math.round(e.r / e.count),
      g: Math.round(e.g / e.count),
      b: Math.round(e.b / e.count),
      a: Math.round(e.a / e.count),
      count: e.count,
    });
  }

  if (entries.length === 0) {
    entries = [{ r: 0, g: 0, b: 0, a: 255, count: 1 }];
  }

  // Median-cut subdivision
  const boxes: ColorEntry[][] = [entries];
  while (boxes.length < targetColors) {
    let bestIdx = -1;
    let bestScore = -1;
    let bestChannel: "r" | "g" | "b" | "a" = "r";

    for (let i = 0; i < boxes.length; i++) {
      const box = boxes[i]!;
      if (box.length < 2) continue;
      let minR = 255, maxR = 0;
      let minG = 255, maxG = 0;
      let minB = 255, maxB = 0;
      let minA = 255, maxA = 0;
      for (const c of box) {
        if (c.r < minR) minR = c.r;
        if (c.r > maxR) maxR = c.r;
        if (c.g < minG) minG = c.g;
        if (c.g > maxG) maxG = c.g;
        if (c.b < minB) minB = c.b;
        if (c.b > maxB) maxB = c.b;
        if (c.a < minA) minA = c.a;
        if (c.a > maxA) maxA = c.a;
      }
      const rSpan = maxR - minR;
      const gSpan = maxG - minG;
      const bSpan = maxB - minB;
      const aSpan = maxA - minA;
      const maxSpan = Math.max(rSpan, gSpan, bSpan, aSpan);
      if (maxSpan === 0) continue;
      const score = maxSpan * Math.log2(box.length + 1);
      if (score > bestScore) {
        bestScore = score;
        bestIdx = i;
        bestChannel =
          maxSpan === aSpan
            ? "a"
            : maxSpan === gSpan
              ? "g"
              : maxSpan === rSpan
                ? "r"
                : "b";
      }
    }

    if (bestIdx === -1) break;
    const box = boxes.splice(bestIdx, 1)[0]!;
    box.sort((x, y) => x[bestChannel] - y[bestChannel]);
    const mid = Math.max(1, Math.floor(box.length / 2));
    boxes.push(box.slice(0, mid), box.slice(mid));
  }

  const palette: Array<[number, number, number, number]> = boxes.map((box) => {
    let sr = 0, sg = 0, sb = 0, sa = 0, total = 0;
    for (const c of box) {
      sr += c.r * c.count;
      sg += c.g * c.count;
      sb += c.b * c.count;
      sa += c.a * c.count;
      total += c.count;
    }
    const denom = Math.max(1, total);
    return [
      Math.round(sr / denom),
      Math.round(sg / denom),
      Math.round(sb / denom),
      Math.round(sa / denom),
    ];
  });

  // Sort opaque colors last so tRNS only needs leading transparent entries
  palette.sort((c1, c2) => c1[3] - c2[3]);

  const cache = new Map<number, number>();
  const mapPixel = (r: number, g: number, b: number, a: number): number => {
    const key =
      ((r >> 3) << 15) | ((g >> 3) << 10) | ((b >> 3) << 5) | (a >> 4);
    const cached = cache.get(key);
    if (cached !== undefined) return cached;

    let bestIndex = 0;
    let bestDist = Infinity;
    for (let i = 0; i < palette.length; i++) {
      const p = palette[i]!;
      const dr = r - p[0];
      const dg = g - p[1];
      const db = b - p[2];
      const da = a - p[3];
      const dist = dr * dr + dg * dg + db * db + da * da * 2;
      if (dist < bestDist) {
        bestDist = dist;
        bestIndex = i;
        if (dist === 0) break;
      }
    }
    cache.set(key, bestIndex);
    return bestIndex;
  };

  return { palette, mapPixel };
}

/**
 * Encodes RGBA pixel data into a standard color-reduced indexed PNG (Color Type 3)
 * with PLTE + optional tRNS chunks and deflate level 9 compression.
 */
export function encodeIndexedPng(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
  maxColors = 256
): Uint8Array {
  const { palette, mapPixel } = quantizeColors(rgba, maxColors);

  // IHDR: width(4), height(4), bitDepth(1)=8, colorType(1)=3(indexed), compression(1)=0, filter(1)=0, interlace(1)=0
  const ihdr = new Uint8Array(13);
  ihdr[0] = (width >>> 24) & 0xff;
  ihdr[1] = (width >>> 16) & 0xff;
  ihdr[2] = (width >>> 8) & 0xff;
  ihdr[3] = width & 0xff;
  ihdr[4] = (height >>> 24) & 0xff;
  ihdr[5] = (height >>> 16) & 0xff;
  ihdr[6] = (height >>> 8) & 0xff;
  ihdr[7] = height & 0xff;
  ihdr[8] = 8;
  ihdr[9] = 3;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const plte = new Uint8Array(palette.length * 3);
  let lastNonOpaque = -1;
  for (let i = 0; i < palette.length; i++) {
    const [r, g, b, a] = palette[i]!;
    plte[i * 3] = r;
    plte[i * 3 + 1] = g;
    plte[i * 3 + 2] = b;
    if (a < 255) lastNonOpaque = i;
  }

  const scanlines = new Uint8Array((width + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * (width + 1);
    scanlines[rowStart] = 0; // Filter type 0 (None)
    const srcRow = y * width * 4;
    for (let x = 0; x < width; x++) {
      const idx = srcRow + x * 4;
      scanlines[rowStart + 1 + x] = mapPixel(
        rgba[idx] ?? 0,
        rgba[idx + 1] ?? 0,
        rgba[idx + 2] ?? 0,
        rgba[idx + 3] ?? 255
      );
    }
  }

  const compressed = zlibSync(scanlines, { level: 9 });
  const chunks: Uint8Array[] = [
    makeChunk("IHDR", ihdr),
    makeChunk("PLTE", plte),
  ];

  if (lastNonOpaque >= 0) {
    const trns = new Uint8Array(lastNonOpaque + 1);
    for (let i = 0; i <= lastNonOpaque; i++) {
      trns[i] = palette[i]![3];
    }
    chunks.push(makeChunk("tRNS", trns));
  }

  chunks.push(makeChunk("IDAT", compressed), makeChunk("IEND", new Uint8Array(0)));
  return concatPng(chunks);
}

/**
 * Encodes RGBA pixels as a lossless 32-bit RGBA PNG (Color Type 6) using Sub filtering.
 */
export function encodeLosslessRgbaPng(
  rgba: Uint8ClampedArray,
  width: number,
  height: number
): Uint8Array {
  const ihdr = new Uint8Array(13);
  ihdr[0] = (width >>> 24) & 0xff;
  ihdr[1] = (width >>> 16) & 0xff;
  ihdr[2] = (width >>> 8) & 0xff;
  ihdr[3] = width & 0xff;
  ihdr[4] = (height >>> 24) & 0xff;
  ihdr[5] = (height >>> 16) & 0xff;
  ihdr[6] = (height >>> 8) & 0xff;
  ihdr[7] = height & 0xff;
  ihdr[8] = 8;
  ihdr[9] = 6;

  const rowStride = width * 4;
  const scanlines = new Uint8Array((rowStride + 1) * height);
  for (let y = 0; y < height; y++) {
    const dst = y * (rowStride + 1);
    const src = y * rowStride;
    scanlines[dst] = 1; // Filter type 1 (Sub)
    for (let x = 0; x < rowStride; x++) {
      const cur = rgba[src + x] ?? 0;
      const left = x >= 4 ? (rgba[src + x - 4] ?? 0) : 0;
      scanlines[dst + 1 + x] = (cur - left) & 0xff;
    }
  }

  const compressed = zlibSync(scanlines, { level: 9 });
  return concatPng([
    makeChunk("IHDR", ihdr),
    makeChunk("IDAT", compressed),
    makeChunk("IEND", new Uint8Array(0)),
  ]);
}
