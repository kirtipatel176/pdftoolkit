import {
  PasswordAttemptManager,
  SecurityValidationPipeline,
} from "@pdftoolkit/security-engine";
import type { DeviceProcessingLimits } from "@pdftoolkit/types";
import { PDFLoadError } from "../core/pdf-loader";
import { PDFEncryptionVerifier } from "./encryption-verifier";

export interface DecryptPdfRequest {
  bytes: Uint8Array;
  filename: string;
  password: string;
  documentKey?: string;
  attemptManager?: PasswordAttemptManager;
  deviceLimits: DeviceProcessingLimits;
  signal?: AbortSignal;
}

export interface DecryptPdfResponse {
  decryptedBytes: Uint8Array;
  pageCount: number;
  wasEncrypted: boolean;
  sourceAlgorithm?: string;
  warnings: string[];
}

export class PDFDecryptionEngine {
  static async decryptPdf(req: DecryptPdfRequest): Promise<DecryptPdfResponse> {
    const attempts = req.attemptManager ?? new PasswordAttemptManager();
    const docKey = req.documentKey ?? "current";
    if (attempts.isLocked(docKey))
      throw new PDFLoadError(
        "PASSWORD_ATTEMPT_LIMIT",
        "Please wait 60 seconds.",
      );
    const security = await SecurityValidationPipeline.validateFileBytes({
      bytes: req.bytes,
      password: req.password,
      signal: req.signal,
      filename: req.filename,
      allowedFormats: ["pdf"],
      maxFileSizeBytes: req.deviceLimits.maxPdfFileSizeBytes,
      deviceLimits: req.deviceLimits,
    });
    if (!security.accepted) {
      if (
        security.errorCode === "INVALID_PDF_PASSWORD" &&
        attempts.recordFailedAttempt(docKey).lockedUntilMs !== null
      )
        throw new PDFLoadError(
          "PASSWORD_ATTEMPT_LIMIT",
          "Please wait 60 seconds.",
        );
      throw new PDFLoadError(
        (security.errorCode as PDFLoadError["code"]) ?? "PDF_LOAD_FAILED",
        security.userMessage ?? "PDF validation failed.",
      );
    }
    attempts.clearAttempts(docKey);
    const decryptedBytes = security.workingBytes ?? req.bytes;
    const encInfo = security.pdfEncryption!;
    const warnings = [...security.warnings];
    if (!encInfo.isEncrypted)
      warnings.push("This PDF is not encrypted. Unlocking is unnecessary.");
    const verified = await PDFEncryptionVerifier.verifyDecryptedOutput(
      decryptedBytes,
      req.signal,
    );
    if (!verified.valid) {
      throw new PDFLoadError(
        "OUTPUT_DECRYPTION_FAILED",
        verified.reason ??
          "Unlocked PDF still requires a password or failed validation.",
      );
    }

    return {
      decryptedBytes,
      pageCount: verified.pageCount,
      wasEncrypted: encInfo.isEncrypted,
      sourceAlgorithm: encInfo.algorithm,
      warnings: [...new Set(warnings)],
    };
  }
}
