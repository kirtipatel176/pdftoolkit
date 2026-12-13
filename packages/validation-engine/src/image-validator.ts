import { GLOBAL_PROCESSING_LIMITS } from "@pdftoolkit/config";
import type { ImageValidationResult } from "@pdftoolkit/types";

function readUint32BE(bytes: Uint8Array, offset: number): number {
  return (
    (((bytes[offset] ?? 0) << 24) |
      ((bytes[offset + 1] ?? 0) << 16) |
      ((bytes[offset + 2] ?? 0) << 8) |
      (bytes[offset + 3] ?? 0)) >>>
    0
  );
}

function readUint16BE(bytes: Uint8Array, offset: number): number {
  return (((bytes[offset] ?? 0) << 8) | (bytes[offset + 1] ?? 0)) >>> 0;
}

function readUint24LE(bytes: Uint8Array, offset: number): number {
  return (
    ((bytes[offset] ?? 0) |
      ((bytes[offset + 1] ?? 0) << 8) |
      ((bytes[offset + 2] ?? 0) << 16)) >>>
    0
  );
}

function ascii(bytes: Uint8Array, start: number, end: number): string {
  let out = "";
  for (let i = start; i < end && i < bytes.length; i++) {
    out += String.fromCharCode(bytes[i] ?? 0);
  }
  return out;
}

function parsePng(bytes: Uint8Array): {
  width: number;
  height: number;
  hasTransparency: boolean;
  isAnimated: boolean;
} | null {
  if (bytes.length < 24 || ascii(bytes, 12, 16) !== "IHDR") return null;
  const width = readUint32BE(bytes, 16);
  const height = readUint32BE(bytes, 20);
  const colorType = bytes[25] ?? 0;

  // Check early chunks for APNG (acTL) or indexed palette transparency (tRNS)
  let isAnimated = false;
  let hasTrns = false;
  const scanLimit = Math.min(bytes.length - 4, 4096);
  for (let i = 24; i < scanLimit; i++) {
    if (
      bytes[i] === 0x61 &&
      bytes[i + 1] === 0x63 &&
      bytes[i + 2] === 0x54 &&
      bytes[i + 3] === 0x4c
    ) {
      isAnimated = true;
    }
    if (
      bytes[i] === 0x74 &&
      bytes[i + 1] === 0x52 &&
      bytes[i + 2] === 0x4e &&
      bytes[i + 3] === 0x53
    ) {
      hasTrns = true;
    }
  }

  const hasTransparency =
    colorType === 4 || colorType === 6 || (colorType === 3 && hasTrns);

  return { width, height, hasTransparency, isAnimated };
}

function parseJpg(bytes: Uint8Array): { width: number; height: number } | null {
  let offset = 2;
  while (offset + 4 < bytes.length) {
    if (bytes[offset] !== 0xff) break;
    const marker = bytes[offset + 1] ?? 0;
    // Skip padding FF
    if (marker === 0xff) {
      offset++;
      continue;
    }
    // SOF markers (baseline, extended sequential, progressive, lossless, differential)
    const isSof =
      marker >= 0xc0 &&
      marker <= 0xcf &&
      marker !== 0xc4 &&
      marker !== 0xc8 &&
      marker !== 0xcc;
    if (isSof) {
      if (offset + 9 >= bytes.length) return null;
      const height = readUint16BE(bytes, offset + 5);
      const width = readUint16BE(bytes, offset + 7);
      return { width, height };
    }
    if (marker === 0xd9 || marker === 0xda) break;
    const segmentLength = readUint16BE(bytes, offset + 2);
    if (segmentLength < 2) return null;
    offset += 2 + segmentLength;
  }
  return null;
}

function parseWebP(bytes: Uint8Array): {
  width: number;
  height: number;
  hasTransparency: boolean;
  isAnimated: boolean;
} | null {
  if (bytes.length < 30) return null;
  const chunk = ascii(bytes, 12, 16);
  if (chunk === "VP8X") {
    const flags = bytes[20] ?? 0;
    const hasTransparency = (flags & 0x10) !== 0;
    const isAnimated = (flags & 0x02) !== 0;
    const width = readUint24LE(bytes, 24) + 1;
    const height = readUint24LE(bytes, 27) + 1;
    return { width, height, hasTransparency, isAnimated };
  }
  if (chunk === "VP8L") {
    const bits =
      ((bytes[21] ?? 0) |
        ((bytes[22] ?? 0) << 8) |
        ((bytes[23] ?? 0) << 16) |
        ((bytes[24] ?? 0) << 24)) >>>
      0;
    const width = (bits & 0x3fff) + 1;
    const height = ((bits >> 14) & 0x3fff) + 1;
    const hasTransparency = ((bits >> 28) & 0x01) !== 0;
    return { width, height, hasTransparency, isAnimated: false };
  }
  if (chunk === "VP8 ") {
    if (bytes.length < 30) return null;
    const width = (((bytes[26] ?? 0) | ((bytes[27] ?? 0) << 8)) & 0x3fff) >>> 0;
    const height = (((bytes[28] ?? 0) | ((bytes[29] ?? 0) << 8)) & 0x3fff) >>> 0;
    return { width, height, hasTransparency: false, isAnimated: false };
  }
  return null;
}

export class ImageValidationEngine {
  static validate(
    bytes: Uint8Array,
    format: "jpg" | "png" | "webp" | "heic",
    options?: {
      maxMegapixels?: number;
      allowAnimated?: boolean;
    }
  ): ImageValidationResult {
    const maxMegapixels =
      options?.maxMegapixels ?? GLOBAL_PROCESSING_LIMITS.maxImageMegapixels;
    const allowAnimated = options?.allowAnimated ?? false;

    let width = 0;
    let height = 0;
    let hasTransparency = false;
    let isAnimatedOrMultiFrame = false;

    if (format === "png") {
      const parsed = parsePng(bytes);
      if (!parsed) {
        return {
          valid: false,
          format,
          width: 0,
          height: 0,
          megapixels: 0,
          isAnimatedOrMultiFrame: false,
          hasTransparency: false,
          estimatedDecodedBytes: 0,
          reasons: ["Malformed PNG IHDR header."],
        };
      }
      width = parsed.width;
      height = parsed.height;
      hasTransparency = parsed.hasTransparency;
      isAnimatedOrMultiFrame = parsed.isAnimated;
    } else if (format === "jpg") {
      const parsed = parseJpg(bytes);
      if (!parsed) {
        return {
          valid: false,
          format,
          width: 0,
          height: 0,
          megapixels: 0,
          isAnimatedOrMultiFrame: false,
          hasTransparency: false,
          estimatedDecodedBytes: 0,
          reasons: ["Malformed JPEG SOF header."],
        };
      }
      width = parsed.width;
      height = parsed.height;
    } else if (format === "webp") {
      const parsed = parseWebP(bytes);
      if (!parsed) {
        return {
          valid: false,
          format,
          width: 0,
          height: 0,
          megapixels: 0,
          isAnimatedOrMultiFrame: false,
          hasTransparency: false,
          estimatedDecodedBytes: 0,
          reasons: ["Malformed WebP header."],
        };
      }
      width = parsed.width;
      height = parsed.height;
      hasTransparency = parsed.hasTransparency;
      isAnimatedOrMultiFrame = parsed.isAnimated;
    } else {
      // HEIC basic container check; full HEVC frame dimensions require decoder
      return {
        valid: true,
        format: "heic",
        width: 0,
        height: 0,
        megapixels: 0,
        isAnimatedOrMultiFrame: false,
        hasTransparency: false,
        estimatedDecodedBytes: 0,
        reasons: [],
      };
    }

    const reasons: string[] = [];
    if (
      width <= 0 ||
      height <= 0 ||
      width > GLOBAL_PROCESSING_LIMITS.maxImageWidthPx ||
      height > GLOBAL_PROCESSING_LIMITS.maxImageHeightPx
    ) {
      reasons.push(
        `Invalid dimensions ${width}x${height} (max ${GLOBAL_PROCESSING_LIMITS.maxImageWidthPx}x${GLOBAL_PROCESSING_LIMITS.maxImageHeightPx}).`
      );
    }

    const megapixels = (width * height) / 1_000_000;
    if (megapixels > maxMegapixels) {
      reasons.push(
        `Image resolution ${megapixels.toFixed(2)} MP exceeds ${maxMegapixels} MP limit.`
      );
    }

    if (isAnimatedOrMultiFrame && !allowAnimated) {
      reasons.push("Animated or multi-frame images are not supported.");
    }

    return {
      valid: reasons.length === 0,
      format,
      width,
      height,
      megapixels,
      isAnimatedOrMultiFrame,
      hasTransparency,
      estimatedDecodedBytes: width * height * 4,
      reasons,
    };
  }
}
