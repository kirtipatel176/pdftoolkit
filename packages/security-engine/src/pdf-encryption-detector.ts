import type { PDFEncryptionInfo } from "@pdftoolkit/types";

export class EncryptionCompatibilityValidator {
  static isSupportedFilter(filterName: string | null): boolean {
    if (!filterName) return false;
    return filterName === "Standard";
  }
}

export class PDFEncryptionDetector {
  private static extractEncryptDictionary(text: string): string {
    const refMatch = text.match(/\/Encrypt\s+(\d+)\s+(\d+)\s+R/);
    if (refMatch) {
      const objNum = refMatch[1];
      const genNum = refMatch[2];
      const objRegex = new RegExp(
        `(?:^|[\\r\\n])${objNum}\\s+${genNum}\\s+obj\\b([\\s\\S]*?)\\bendobj\\b`
      );
      const objMatch = text.match(objRegex);
      if (objMatch?.[1]) {
        return objMatch[1];
      }
    }
    const inlineMatch = text.match(/\/Encrypt\s*<<([\s\S]*?)>>/);
    if (inlineMatch?.[1]) {
      return inlineMatch[1];
    }
    return text;
  }

  static detect(bytes: Uint8Array): PDFEncryptionInfo {
    const text = new TextDecoder("latin1").decode(bytes);
    if (!text.includes("/Encrypt")) {
      return {
        isEncrypted: false,
        supported: true,
        requiresPassword: false,
      };
    }

    const encryptDict = this.extractEncryptDictionary(text);

    // Check /Filter /Standard vs certificate (/Adobe.PubSec, /Entrust, etc.)
    const filterMatch = encryptDict.match(/\/Filter\s*\/([A-Za-z0-9._-]+)/);
    const filterName = filterMatch?.[1] ?? null;

    if (!EncryptionCompatibilityValidator.isSupportedFilter(filterName)) {
      return {
        isEncrypted: true,
        supported: false,
        algorithm: filterName ?? "Unknown/DRM",
        requiresPassword: false,
      };
    }

    const versionMatch = encryptDict.match(/\/V\s+(\d+)/);
    const revisionMatch = encryptDict.match(/\/R\s+(\d+)/);
    const v = Number(versionMatch?.[1] ?? 0);
    const r = Number(revisionMatch?.[1] ?? 0);

    // Match top-level key length (avoid matching /Length 32 inside /StdCF sub-dictionary)
    const lengthMatches = [...encryptDict.matchAll(/\/Length\s+(\d+)/g)].map(
      (m) => Number(m[1])
    );
    const bitLengthMatch = lengthMatches.find((n) => n >= 40);
    const keyLengthBits =
      v >= 5 || r >= 5
        ? 256
        : bitLengthMatch ?? (v === 4 || v === 2 ? 128 : 40);

    let algorithm = "RC4-40";
    if (v >= 5 || r >= 5) {
      algorithm = r === 5 ? "AES-256 (R5)" : "AES-256 (R6)";
    } else if (v === 4) {
      algorithm = encryptDict.includes("/AESV2") ? "AES-128" : "RC4-128";
    } else if (v === 2 || v === 3) {
      algorithm = "RC4-128";
    }

    if (v === 0 && r === 0) {
      return {
        isEncrypted: true,
        supported: false,
        algorithm: "Malformed/Unsupported Encryption Dictionary",
        requiresPassword: false,
      };
    }

    return {
      isEncrypted: true,
      supported: true,
      algorithm,
      version: v || undefined,
      revision: r || undefined,
      keyLengthBits,
      requiresPassword: true,
    };
  }
}
