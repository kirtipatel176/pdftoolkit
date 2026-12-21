import { PDFDocument } from "pdf-lib";
import {
  OutputValidationEngine,
  PDFEncryptionDetector,
} from "@pdftoolkit/security-engine";
import { QpdfEngineAdapter } from "../wasm/engine-adapter";

export interface EncryptionVerificationResult {
  valid: boolean;
  opensWithCorrectPassword: boolean;
  rejectsEmptyPassword: boolean;
  rejectsWrongPassword: boolean;
  algorithmVerified?: string;
  revision?: number;
  bits?: number;
  reason?: string;
}

export interface DecryptionVerificationResult {
  valid: boolean;
  opensWithoutPassword: boolean;
  pageCount: number;
  reason?: string;
}

export class PDFEncryptionVerifier {
  /**
   * Independently verifies an AES-256 encrypted PDF:
   * 1. Rejects empty password (cannot open without password).
   * 2. Rejects an incorrect password.
   * 3. Opens cleanly with the user's password and confirms V=5, R=6, 256-bit AES.
   */
  static async verifyEncryptedOutput(
    encryptedBytes: Uint8Array,
    expectedUserPassword: string,
    signal?: AbortSignal,
  ): Promise<EncryptionVerificationResult> {
    const staticInfo = await PDFEncryptionDetector.detect(encryptedBytes);
    if (!staticInfo.isEncrypted || !staticInfo.supported) {
      return {
        valid: false,
        opensWithCorrectPassword: false,
        rejectsEmptyPassword: false,
        rejectsWrongPassword: false,
        reason:
          "Output PDF does not contain a valid Standard encryption dictionary.",
      };
    }

    const emptyCheck = await QpdfEngineAdapter.checkIntegrity(
      encryptedBytes,
      "",
      signal,
    );
    const rejectsEmptyPassword = !emptyCheck.valid;

    // Appending to a 127-byte password can leave the effective key unchanged.
    const wrongPassword = expectedUserPassword.startsWith("!") ? "?" : "!";
    const wrongCheck = await QpdfEngineAdapter.checkIntegrity(
      encryptedBytes,
      wrongPassword,
      signal,
    );
    const rejectsWrongPassword = !wrongCheck.valid;

    const correctCheck = await QpdfEngineAdapter.checkIntegrity(
      encryptedBytes,
      expectedUserPassword,
      signal,
    );
    const opensWithCorrectPassword = correctCheck.valid;

    if (
      !opensWithCorrectPassword ||
      !rejectsEmptyPassword ||
      !rejectsWrongPassword
    ) {
      return {
        valid: false,
        opensWithCorrectPassword,
        rejectsEmptyPassword,
        rejectsWrongPassword,
        reason:
          "Encrypted output failed independent password enforcement verification.",
      };
    }

    const info = await QpdfEngineAdapter.inspectJson(
      encryptedBytes,
      expectedUserPassword,
      signal,
    );

    if (
      !info.encrypted ||
      info.encryptionParameters.bits !== 256 ||
      info.encryptionParameters.R !== 6
    ) {
      return {
        valid: false,
        opensWithCorrectPassword,
        rejectsEmptyPassword,
        rejectsWrongPassword,
        reason: `Expected AES-256 (R6), got V=${info.encryptionParameters.V}, R=${info.encryptionParameters.R}, bits=${info.encryptionParameters.bits}.`,
      };
    }

    const plain = await QpdfEngineAdapter.decrypt(
      encryptedBytes,
      expectedUserPassword,
      signal,
    );
    const content = await OutputValidationEngine.validate({
      bytes: plain,
      expectedFilename: "result.pdf",
      expectedFormat: "pdf",
    });
    if (!content.valid)
      return {
        valid: false,
        opensWithCorrectPassword,
        rejectsEmptyPassword,
        rejectsWrongPassword,
        reason: content.reason,
      };

    return {
      valid: true,
      opensWithCorrectPassword,
      rejectsEmptyPassword,
      rejectsWrongPassword,
      algorithmVerified: "AES-256 (R6)",
      revision: info.encryptionParameters.R,
      bits: info.encryptionParameters.bits,
    };
  }

  /**
   * Independently verifies an unlocked PDF opens without any password in both
   * QPDF and pdf-lib.
   */
  static async verifyDecryptedOutput(
    decryptedBytes: Uint8Array,
    signal?: AbortSignal,
  ): Promise<DecryptionVerificationResult> {
    const staticInfo = await PDFEncryptionDetector.detect(decryptedBytes);
    if (staticInfo.isEncrypted) {
      return {
        valid: false,
        opensWithoutPassword: false,
        pageCount: 0,
        reason: "Unlocked PDF still contains an encryption dictionary.",
      };
    }

    const check = await QpdfEngineAdapter.checkIntegrity(
      decryptedBytes,
      undefined,
      signal,
    );
    if (!check.valid) {
      return {
        valid: false,
        opensWithoutPassword: false,
        pageCount: 0,
        reason: "Unlocked PDF failed structural integrity verification.",
      };
    }

    try {
      const doc = await PDFDocument.load(decryptedBytes, {
        ignoreEncryption: false,
      });
      return {
        valid: true,
        opensWithoutPassword: true,
        pageCount: doc.getPageCount(),
      };
    } catch {
      return {
        valid: false,
        opensWithoutPassword: false,
        pageCount: 0,
        reason: "Unlocked PDF could not be opened without a password.",
      };
    }
  }
}
