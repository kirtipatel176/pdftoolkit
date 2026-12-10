import { GLOBAL_PROCESSING_LIMITS } from "@pdftoolkit/config";
import type { SecurityErrorCode } from "@pdftoolkit/types";
import {
  ImageValidationEngine,
  PDFStructureValidator,
  SignatureValidator,
} from "@pdftoolkit/validation-engine";

export interface OutputValidationResult {
  valid: boolean;
  errorCode?: SecurityErrorCode;
  reason?: string;
}

export class OutputValidationEngine {
  static validate(params: {
    bytes: Uint8Array;
    expectedFormat: "pdf" | "jpg" | "png" | "webp" | "zip";
    expectedFilename: string;
  }): OutputValidationResult {
    if (params.bytes.length === 0) {
      return {
        valid: false,
        errorCode: "OUTPUT_VALIDATION_FAILED",
        reason: "Generated output is empty (0 bytes).",
      };
    }

    if (params.bytes.length > GLOBAL_PROCESSING_LIMITS.maxOutputSizeBytes) {
      return {
        valid: false,
        errorCode: "OUTPUT_VALIDATION_FAILED",
        reason: "Generated output exceeds 50 MB maximum output size.",
      };
    }

    if (params.expectedFormat === "zip") {
      const isZip =
        params.bytes.length >= 4 &&
        params.bytes[0] === 0x50 &&
        params.bytes[1] === 0x4b &&
        params.bytes[2] === 0x03 &&
        params.bytes[3] === 0x04;
      if (!isZip) {
        return {
          valid: false,
          errorCode: "OUTPUT_VALIDATION_FAILED",
          reason: "Generated ZIP archive failed signature verification.",
        };
      }
      return { valid: true };
    }

    const sig = SignatureValidator.inspect(params.bytes, params.expectedFilename);
    if (!sig.valid || sig.detectedExtension !== params.expectedFormat) {
      return {
        valid: false,
        errorCode: "OUTPUT_VALIDATION_FAILED",
        reason: "Generated output signature does not match expected format.",
      };
    }

    if (params.expectedFormat === "pdf") {
      const pdf = PDFStructureValidator.inspect(params.bytes);
      if (!pdf.valid) {
        return {
          valid: false,
          errorCode: "OUTPUT_VALIDATION_FAILED",
          reason: pdf.reasons[0] ?? "Generated PDF failed structural check.",
        };
      }
      return { valid: true };
    }

    const img = ImageValidationEngine.validate(
      params.bytes,
      params.expectedFormat
    );
    if (!img.valid) {
      return {
        valid: false,
        errorCode: "OUTPUT_VALIDATION_FAILED",
        reason: img.reasons[0] ?? "Generated image failed dimension check.",
      };
    }

    return { valid: true };
  }
}
