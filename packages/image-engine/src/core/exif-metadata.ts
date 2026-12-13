/**
 * EXIF orientation and metadata helpers for browser-side image processing.
 * Parses orientation tags without executing arbitrary metadata scripts and
 * provides pure-TypeScript chunk stripping for PNG files.
 */

function readUint16(
  bytes: Uint8Array,
  offset: number,
  littleEndian: boolean
): number {
  if (offset + 1 >= bytes.length) return 0;
  const b0 = bytes[offset] ?? 0;
  const b1 = bytes[offset + 1] ?? 0;
  return littleEndian ? b0 | (b1 << 8) : (b0 << 8) | b1;
}

function readUint32(
  bytes: Uint8Array,
  offset: number,
  littleEndian: boolean
): number {
  if (offset + 3 >= bytes.length) return 0;
  const b0 = bytes[offset] ?? 0;
  const b1 = bytes[offset + 1] ?? 0;
  const b2 = bytes[offset + 2] ?? 0;
  const b3 = bytes[offset + 3] ?? 0;
  return littleEndian
    ? (b0 | (b1 << 8) | (b2 << 16) | (b3 << 24)) >>> 0
    : ((b0 << 24) | (b1 << 16) | (b2 << 8) | b3) >>> 0;
}

/**
 * Extracts the EXIF Orientation tag (1..8) from JPEG APP1 segments.
 * Returns 1 (normal) if no EXIF orientation tag is present or valid.
 */
export function parseJpegExifOrientation(bytes: Uint8Array): number {
  if (bytes.length < 12 || bytes[0] !== 0xff || bytes[1] !== 0xd8) {
    return 1;
  }

  let offset = 2;
  while (offset + 4 < bytes.length) {
    if (bytes[offset] !== 0xff) break;
    const marker = bytes[offset + 1] ?? 0;
    if (marker === 0xff) {
      offset++;
      continue;
    }
    if (marker === 0xd9 || marker === 0xda) break;

    const segmentLength = readUint16(bytes, offset + 2, false);
    if (segmentLength < 2 || offset + 2 + segmentLength > bytes.length) {
      break;
    }

    // APP1 marker (0xFFE1) with "Exif\0\0"
    if (
      marker === 0xe1 &&
      segmentLength >= 14 &&
      bytes[offset + 4] === 0x45 &&
      bytes[offset + 5] === 0x78 &&
      bytes[offset + 6] === 0x69 &&
      bytes[offset + 7] === 0x66 &&
      bytes[offset + 8] === 0x00 &&
      bytes[offset + 9] === 0x00
    ) {
      const tiffStart = offset + 10;
      const endian0 = bytes[tiffStart] ?? 0;
      const endian1 = bytes[tiffStart + 1] ?? 0;
      const littleEndian = endian0 === 0x49 && endian1 === 0x49;
      const bigEndian = endian0 === 0x4d && endian1 === 0x4d;
      if (!littleEndian && !bigEndian) return 1;

      const magic = readUint16(bytes, tiffStart + 2, littleEndian);
      if (magic !== 42) return 1;

      const ifdOffset = readUint32(bytes, tiffStart + 4, littleEndian);
      const ifdStart = tiffStart + ifdOffset;
      if (ifdStart + 2 > bytes.length) return 1;

      const entryCount = readUint16(bytes, ifdStart, littleEndian);
      const maxEntries = Math.min(entryCount, 128);

      for (let i = 0; i < maxEntries; i++) {
        const entryOffset = ifdStart + 2 + i * 12;
        if (entryOffset + 12 > bytes.length) break;
        const tag = readUint16(bytes, entryOffset, littleEndian);
        if (tag === 0x0112) {
          const val = readUint16(bytes, entryOffset + 8, littleEndian);
          return val >= 1 && val <= 8 ? val : 1;
        }
      }
      return 1;
    }

    offset += 2 + segmentLength;
  }

  return 1;
}

/**
 * Strips non-essential ancillary PNG chunks (eXIf, tEXt, zTXt, iTXt, tIME, pHYs, etc.)
 * while preserving critical image chunks (IHDR, PLTE, tRNS, IDAT, IEND).
 */
export function stripPngAncillaryChunks(bytes: Uint8Array): Uint8Array {
  const PNG_SIG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (bytes.length < 24) return bytes;
  for (let i = 0; i < PNG_SIG.length; i++) {
    if (bytes[i] !== PNG_SIG[i]) return bytes;
  }

  const KEEP_CHUNKS = new Set(["IHDR", "PLTE", "tRNS", "IDAT", "IEND"]);
  const chunks: Uint8Array[] = [bytes.slice(0, 8)];
  let offset = 8;

  while (offset + 12 <= bytes.length) {
    const length = readUint32(bytes, offset, false);
    const totalChunkSize = 12 + length;
    if (offset + totalChunkSize > bytes.length) {
      // Truncated chunk: return original untouched so validation catches it
      return bytes;
    }

    const type = String.fromCharCode(
      bytes[offset + 4] ?? 0,
      bytes[offset + 5] ?? 0,
      bytes[offset + 6] ?? 0,
      bytes[offset + 7] ?? 0
    );

    if (KEEP_CHUNKS.has(type)) {
      chunks.push(bytes.slice(offset, offset + totalChunkSize));
    }

    offset += totalChunkSize;
    if (type === "IEND") break;
  }

  const totalLen = chunks.reduce((sum, c) => sum + c.length, 0);
  const out = new Uint8Array(totalLen);
  let pos = 0;
  for (const chunk of chunks) {
    out.set(chunk, pos);
    pos += chunk.length;
  }
  return out;
}

/**
 * Returns true if any pixel in an RGBA buffer has alpha < 255.
 */
export function detectAlphaInRgba(rgba: Uint8ClampedArray): boolean {
  for (let i = 3; i < rgba.length; i += 4) {
    if ((rgba[i] ?? 255) < 255) return true;
  }
  return false;
}
