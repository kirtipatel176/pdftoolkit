import { SecurityValidationPipeline } from "@pdftoolkit/security-engine";
import type { DeviceProcessingLimits } from "@pdftoolkit/types";
import { PDFLoadError } from "../core/pdf-loader";
import {
  QpdfEngineAdapter,
  type QpdfEncryptPermissions,
} from "../wasm/engine-adapter";
import { PDFEncryptionVerifier } from "./encryption-verifier";
import { PDFPasswordManager } from "./password-validator";

export interface EncryptPdfRequest {
  bytes: Uint8Array;
  filename: string;
  userPassword: string;
  confirmPassword: string;
  ownerPassword?: string;
  existingPassword?: string;
  permissions?: QpdfEncryptPermissions;
  cleartextMetadata?: boolean;
  deviceLimits: DeviceProcessingLimits;
  signal?: AbortSignal;
}

export interface EncryptPdfResponse {
  encryptedBytes: Uint8Array;
  pageCount: number;
  algorithm: string;
  warnings: string[];
}

export class PDFEncryptionEngine {
  static async encryptPdf(req: EncryptPdfRequest): Promise<EncryptPdfResponse> {
    const pwCheck = PDFPasswordManager.validateNewPassword(
      req.userPassword,
      req.confirmPassword,
    );
    if (!pwCheck.valid) {
      throw new PDFLoadError(
        pwCheck.errorCode ?? "PASSWORD_LENGTH_EXCEEDED",
        pwCheck.message ?? "Invalid password.",
      );
    }

    const warnings: string[] = [];
    const security = await SecurityValidationPipeline.validateFileBytes({
      bytes: req.bytes,
      password: req.existingPassword,
      signal: req.signal,
      filename: req.filename,
      allowedFormats: ["pdf"],
      maxFileSizeBytes: req.deviceLimits.maxPdfFileSizeBytes,
      deviceLimits: req.deviceLimits,
    });

    if (!security.accepted) {
      throw new PDFLoadError(
        (security.errorCode as PDFLoadError["code"] | undefined) ??
          "PDF_LOAD_FAILED",
        security.userMessage ?? "PDF failed security validation.",
      );
    }
    const sourceBytes = security.workingBytes ?? req.bytes;
    warnings.push(
      ...security.warnings.filter(
        (w) => !w.startsWith("This PDF was unlocked"),
      ),
    );

    const ownerPassword =
      req.ownerPassword &&
      req.ownerPassword.trim().length > 0 &&
      req.ownerPassword !== req.userPassword
        ? req.ownerPassword
        : PDFPasswordManager.generateDistinctOwnerPassword(req.userPassword);

    const encryptedBytes = await QpdfEngineAdapter.encrypt(sourceBytes, {
      userPassword: req.userPassword,
      ownerPassword,
      bits: 256,
      permissions: req.permissions,
      cleartextMetadata: req.cleartextMetadata,
      signal: req.signal,
    });

    const verified = await PDFEncryptionVerifier.verifyEncryptedOutput(
      encryptedBytes,
      req.userPassword,
      req.signal,
    );

    if (!verified.valid) {
      throw new PDFLoadError(
        "OUTPUT_ENCRYPTION_MISMATCH",
        verified.reason ?? "Encrypted output verification failed.",
      );
    }

    return {
      encryptedBytes,
      pageCount: security.pdfStructure?.pageCount ?? 1,
      algorithm: verified.algorithmVerified ?? "AES-256 (R6)",
      warnings: [...new Set(warnings)],
    };
  }
}
