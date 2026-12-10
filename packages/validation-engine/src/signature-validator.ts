import type { FileSignatureValidationResult } from "@pdftoolkit/types";
import { FilenameSanitizer } from "./filename-sanitizer";

export type DetectedBinaryFormat = "pdf" | "jpg" | "png" | "webp" | "heic";

const HEIC_BRANDS = new Set(["heic", "heix", "hevc", "hevx", "mif1", "msf1"]);

function startsWithBytes(bytes: Uint8Array, prefix: readonly number[]): boolean {
  if (bytes.length < prefix.length) return false;
  for (let i = 0; i < prefix.length; i++) {
    if (bytes[i] !== prefix[i]) return false;
  }
  return true;
}

function asciiSlice(bytes: Uint8Array, start: number, end: number): string {
  if (bytes.length < end) return "";
  let out = "";
  for (let i = start; i < end; i++) {
    out += String.fromCharCode(bytes[i] ?? 0);
  }
  return out;
}

function isDangerousTextPayload(bytes: Uint8Array): boolean {
  const sample = asciiSlice(bytes, 0, Math.min(bytes.length, 256))
    .trimStart()
    .toLowerCase();
  return (
    sample.startsWith("<svg") ||
    sample.startsWith("<?xml") ||
    sample.startsWith("<!doctype html") ||
    sample.startsWith("<html") ||
    sample.startsWith("<script")
  );
}

function isExecutableOrArchive(bytes: Uint8Array): string | null {
  // PE (MZ), ELF, Mach-O, Shebang
  if (startsWithBytes(bytes, [0x4d, 0x5a])) return "Windows PE executable";
  if (startsWithBytes(bytes, [0x7f, 0x45, 0x4c, 0x46])) return "ELF executable";
  if (
    startsWithBytes(bytes, [0xcf, 0xfa, 0xed, 0xfe]) ||
    startsWithBytes(bytes, [0xfe, 0xed, 0xfa, 0xcf])
  ) {
    return "Mach-O executable";
  }
  if (startsWithBytes(bytes, [0x23, 0x21])) return "Shell script";
  // ZIP / RAR / 7z / GZIP
  if (startsWithBytes(bytes, [0x50, 0x4b, 0x03, 0x04])) return "ZIP archive";
  if (startsWithBytes(bytes, [0x52, 0x61, 0x72, 0x21])) return "RAR archive";
  if (startsWithBytes(bytes, [0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c])) {
    return "7z archive";
  }
  if (startsWithBytes(bytes, [0x1f, 0x8b])) return "GZIP archive";
  return null;
}

export class SignatureValidator {
  static inspect(
    bytes: Uint8Array,
    originalFilename: string
  ): FileSignatureValidationResult {
    const sanitizedFilename = FilenameSanitizer.sanitize(originalFilename);

    if (bytes.length === 0) {
      return {
        valid: false,
        detectedMimeType: null,
        detectedExtension: null,
        sanitizedFilename,
        reasons: ["File is empty (0 bytes)."],
      };
    }

    const dangerousBinary = isExecutableOrArchive(bytes);
    if (dangerousBinary) {
      return {
        valid: false,
        detectedMimeType: null,
        detectedExtension: null,
        sanitizedFilename,
        reasons: [`Rejected disallowed binary format: ${dangerousBinary}.`],
      };
    }

    if (isDangerousTextPayload(bytes)) {
      return {
        valid: false,
        detectedMimeType: null,
        detectedExtension: null,
        sanitizedFilename,
        reasons: ["Rejected SVG/HTML/XML text payload."],
      };
    }

    // PDF: %PDF-
    if (startsWithBytes(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d])) {
      return {
        valid: true,
        detectedMimeType: "application/pdf",
        detectedExtension: "pdf",
        sanitizedFilename: FilenameSanitizer.sanitize(originalFilename, "pdf"),
        reasons: [],
      };
    }

    // PNG: 89 50 4E 47 0D 0A 1A 0A
    if (
      startsWithBytes(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
    ) {
      return {
        valid: true,
        detectedMimeType: "image/png",
        detectedExtension: "png",
        sanitizedFilename: FilenameSanitizer.sanitize(originalFilename, "png"),
        reasons: [],
      };
    }

    // JPG: FF D8 FF
    if (startsWithBytes(bytes, [0xff, 0xd8, 0xff])) {
      return {
        valid: true,
        detectedMimeType: "image/jpeg",
        detectedExtension: "jpg",
        sanitizedFilename: FilenameSanitizer.sanitize(originalFilename, "jpg"),
        reasons: [],
      };
    }

    // WebP: RIFF....WEBP
    if (
      asciiSlice(bytes, 0, 4) === "RIFF" &&
      asciiSlice(bytes, 8, 12) === "WEBP"
    ) {
      return {
        valid: true,
        detectedMimeType: "image/webp",
        detectedExtension: "webp",
        sanitizedFilename: FilenameSanitizer.sanitize(originalFilename, "webp"),
        reasons: [],
      };
    }

    // HEIC: ....ftyp<brand>
    if (asciiSlice(bytes, 4, 8) === "ftyp") {
      const brand = asciiSlice(bytes, 8, 12);
      if (HEIC_BRANDS.has(brand)) {
        return {
          valid: true,
          detectedMimeType: "image/heic",
          detectedExtension: "heic",
          sanitizedFilename: FilenameSanitizer.sanitize(
            originalFilename,
            "heic"
          ),
          reasons: [],
        };
      }
    }

    return {
      valid: false,
      detectedMimeType: null,
      detectedExtension: null,
      sanitizedFilename,
      reasons: ["Binary signature does not match any supported format."],
    };
  }
}
