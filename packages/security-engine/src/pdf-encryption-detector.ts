import { PDFDict, PDFName, PDFNumber } from "pdf-lib";
import type { PDFEncryptionInfo } from "@pdftoolkit/types";
import { PDFStructureValidator } from "@pdftoolkit/validation-engine";

export class EncryptionCompatibilityValidator {
  static isSupportedFilter(filterName: string | null): boolean {
    return filterName === "Standard";
  }
}

export class PDFEncryptionDetector {
  static async detect(bytes: Uint8Array): Promise<PDFEncryptionInfo> {
    const context = await PDFStructureValidator.readMetadata(bytes);
    const encrypt = context.trailerInfo.Encrypt;
    if (!encrypt)
      return { isEncrypted: false, supported: true, requiresPassword: false };
    const dict = context.lookup(encrypt, PDFDict);
    const name = PDFName.of;
    const filter =
      dict.lookupMaybe(name("Filter"), PDFName)?.decodeText() ?? null;
    const number = (k: string) =>
      dict.lookupMaybe(name(k), PDFNumber)?.asNumber() ?? 0;
    const v = number("V"),
      r = number("R");
    if (
      !EncryptionCompatibilityValidator.isSupportedFilter(filter) ||
      !(v || r)
    ) {
      return {
        isEncrypted: true,
        supported: false,
        requiresPassword: false,
        algorithm: "Unsupported encryption",
      };
    }
    const bits =
      v >= 5 || r >= 5 ? 256 : number("Length") || (v >= 2 ? 128 : 40);
    const cf = dict.lookupMaybe(name("CF"), PDFDict);
    const aes = cf?.values().some((entry) => {
      const method = context.lookup(entry);
      return (
        method instanceof PDFDict &&
        method.lookup(name("CFM")) === name("AESV2")
      );
    });
    const algorithm =
      bits === 256 ? `AES-256 (R${r})` : aes ? "AES-128" : `RC4-${bits}`;
    return {
      isEncrypted: true,
      supported: true,
      requiresPassword: true,
      version: v,
      revision: r,
      keyLengthBits: bits,
      algorithm,
    };
  }
}
