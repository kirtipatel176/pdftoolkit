import { PDFDocument } from "pdf-lib";
import {
  OutputValidationEngine,
  PDFEncryptionDetector,
} from "@pdftoolkit/security-engine";
import { unzipSync } from "fflate";
import type { PDFGeneratedFile } from "../core/pdf-types";
import { QpdfEngineAdapter } from "../wasm/engine-adapter";

export interface PdfOutputVerifyParams {
  bytes: Uint8Array;
  filename: string;
  expectedPageCount?: number;
  expectEncrypted?: boolean;
  password?: string;
  signal?: AbortSignal;
}

export class PDFOutputVerificationEngine {
  static async verifyPdfOutput(
    params: PdfOutputVerifyParams,
  ): Promise<{ valid: boolean; reason?: string }> {
    try {
      let bytes = params.bytes;
      if (params.expectEncrypted) {
        const enc = await PDFEncryptionDetector.detect(bytes);
        if (!enc.isEncrypted || !enc.supported)
          return { valid: false, reason: "Missing supported encryption." };
        bytes = await QpdfEngineAdapter.decrypt(
          bytes,
          params.password ?? "",
          params.signal,
        );
      }
      const check = await OutputValidationEngine.validate({
        bytes,
        expectedFormat: "pdf",
        expectedFilename: params.filename,
      });
      if (!check.valid) return check;
      const doc = await PDFDocument.load(bytes, {
        ignoreEncryption: false,
        throwOnInvalidObject: true,
      });
      if (
        params.expectedPageCount !== undefined &&
        doc.getPageCount() !== params.expectedPageCount
      ) {
        return {
          valid: false,
          reason: `Expected ${params.expectedPageCount} pages, got ${doc.getPageCount()}.`,
        };
      }
    } catch {
      return {
        valid: false,
        reason: "Generated PDF could not be re-parsed by pdf-lib.",
      };
    }

    return { valid: true };
  }

  static verifyZipOutput(
    zipBytes: Uint8Array,
    expectedFilenames: readonly string[],
  ): { valid: boolean; reason?: string } {
    const baseCheck = OutputValidationEngine.validateBinary({
      bytes: zipBytes,
      expectedFormat: "zip",
      expectedFilename: "bundle.zip",
    });
    if (!baseCheck.valid) {
      return { valid: false, reason: baseCheck.reason };
    }

    try {
      const entries = unzipSync(zipBytes);
      const keys = Object.keys(entries);
      if (keys.length === 0) {
        return { valid: false, reason: "Generated ZIP archive is empty." };
      }
      for (const expected of expectedFilenames) {
        if (!entries[expected] || entries[expected]!.length === 0) {
          return {
            valid: false,
            reason: `ZIP archive is missing expected entry "${expected}".`,
          };
        }
      }
      return { valid: true };
    } catch {
      return { valid: false, reason: "Generated ZIP archive is corrupted." };
    }
  }
}

export async function validateGeneratedOutput(
  output: PDFGeneratedFile,
  expectedPageCount?: number,
): Promise<{ valid: boolean; reason?: string }> {
  if (output.format === "pdf") {
    return PDFOutputVerificationEngine.verifyPdfOutput({
      bytes: output.bytes,
      filename: output.filename,
      expectedPageCount,
    });
  }

  const baseCheck = OutputValidationEngine.validateBinary({
    bytes: output.bytes,
    expectedFormat: output.format,
    expectedFilename: output.filename,
  });

  if (!baseCheck.valid) {
    return { valid: false, reason: baseCheck.reason };
  }

  return { valid: true };
}
