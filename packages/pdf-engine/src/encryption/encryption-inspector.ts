import { PDFEncryptionDetector } from "@pdftoolkit/security-engine";
import type { PDFEncryptionInfo } from "@pdftoolkit/types";
import { QpdfEngineAdapter } from "../wasm/engine-adapter";

export interface DetailedEncryptionReport extends PDFEncryptionInfo {
  capabilities?: {
    printHigh: boolean;
    printLow: boolean;
    extract: boolean;
    modify: boolean;
    modifyAnnotations: boolean;
    modifyAssembly: boolean;
    modifyForms: boolean;
    modifyOther: boolean;
  };
  pdfVersion?: string;
}

export class PDFEncryptionInspector {
  /**
   * Performs fast static header/dictionary encryption inspection without decoding
   * streams. Rejects unsupported DRM/certificate handlers.
   */
  static inspectBytes(bytes: Uint8Array): Promise<PDFEncryptionInfo> {
    return PDFEncryptionDetector.detect(bytes);
  }

  /**
   * Performs deep QPDF JSON inspection using an authorized password (or no password
   * for unencrypted / owner-only documents).
   */
  static async inspectWithEngine(
    bytes: Uint8Array,
    password?: string,
    signal?: AbortSignal,
  ): Promise<DetailedEncryptionReport> {
    const basic = await PDFEncryptionDetector.detect(bytes);
    if (basic.isEncrypted && !basic.supported) {
      return basic;
    }

    const json = await QpdfEngineAdapter.inspectJson(bytes, password, signal);
    const p = json.encryptionParameters;
    let algorithm = basic.algorithm;
    if (json.encrypted) {
      if (p.V >= 5 || p.bits >= 256) {
        algorithm = p.R === 5 ? "AES-256 (R5)" : "AES-256 (R6)";
      } else if (p.V === 4) {
        algorithm = p.method.toLowerCase().includes("aes")
          ? "AES-128"
          : "RC4-128";
      } else if (p.V > 0) {
        algorithm = `RC4-${p.bits || 40}`;
      }
    }

    return {
      isEncrypted: json.encrypted,
      supported: true,
      algorithm,
      version: p.V || undefined,
      revision: p.R || undefined,
      keyLengthBits: p.bits || undefined,
      requiresPassword: json.encrypted && Boolean(password),
      capabilities: json.capabilities,
      pdfVersion: json.pdfVersion,
    };
  }
}
