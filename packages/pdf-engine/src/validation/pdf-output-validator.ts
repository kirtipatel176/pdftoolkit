import { PDFDocument } from "pdf-lib";
import {
  OutputValidationEngine,
  PDFActiveContentInspector,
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
    params: PdfOutputVerifyParams
  ): Promise<{ valid: boolean; reason?: string }> {
    const baseCheck = OutputValidationEngine.validate({
      bytes: params.bytes,
      expectedFormat: "pdf",
      expectedFilename: params.filename,
    });
    if (!baseCheck.valid) {
      return { valid: false, reason: baseCheck.reason };
    }

    const enc = PDFEncryptionDetector.detect(params.bytes);
    if (params.expectEncrypted === true && !enc.isEncrypted) {
      return {
        valid: false,
        reason: "Expected encrypted PDF output, but encryption dictionary is missing.",
      };
    }
    if (params.expectEncrypted === false && enc.isEncrypted) {
      return {
        valid: false,
        reason: "Expected unencrypted PDF output, but encryption dictionary is still present.",
      };
    }

    const active = PDFActiveContentInspector.inspect(params.bytes);
    if (!active.safeToProcess) {
      return {
        valid: false,
        reason: active.rejectedReasons[0] ?? "Generated PDF violates active content policy.",
      };
    }

    if (params.expectEncrypted) {
      const check = await QpdfEngineAdapter.checkIntegrity(
        params.bytes,
        params.password,
        params.signal
      );
      if (!check.valid) {
        return {
          valid: false,
          reason: "Generated encrypted PDF failed integrity or password check.",
        };
      }
      return { valid: true };
    }

    try {
      const doc = await PDFDocument.load(params.bytes, {
        ignoreEncryption: false,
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
    expectedFilenames: readonly string[]
  ): { valid: boolean; reason?: string } {
    const baseCheck = OutputValidationEngine.validate({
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
  expectedPageCount?: number
): Promise<{ valid: boolean; reason?: string }> {
  if (output.format === "pdf") {
    return PDFOutputVerificationEngine.verifyPdfOutput({
      bytes: output.bytes,
      filename: output.filename,
      expectedPageCount,
    });
  }

  const baseCheck = OutputValidationEngine.validate({
    bytes: output.bytes,
    expectedFormat: output.format,
    expectedFilename: output.filename,
  });

  if (!baseCheck.valid) {
    return { valid: false, reason: baseCheck.reason };
  }

  return { valid: true };
}
