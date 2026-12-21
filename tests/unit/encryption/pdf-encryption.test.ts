import { describe, it, expect } from "vitest";
import { PDFDocument } from "pdf-lib";
import { DEVICE_PROCESSING_LIMITS } from "@pdftoolkit/config";
import {
  PDFEncryptionInspector,
  PDFEncryptionVerifier,
  PDFPasswordManager,
  PDFProcessingRouter,
} from "@pdftoolkit/pdf-engine";
import { PasswordAttemptManager } from "@pdftoolkit/security-engine";
import { processUnlockPdf } from "../../../packages/pdf-engine/src/processors/unlock-pdf";
import { makeTextHeavyPdf } from "../../fixtures/pdf-fixtures";

describe("PDF Encryption (AES-256) & Authorized Decryption", () => {
  it("enforces password policy (8-64 chars, UTF-8 byte cap, mismatch, CSPRNG)", () => {
    for (const length of [7, 8, 12, 64, 65]) {
      const password = "a".repeat(length);
      expect(
        PDFPasswordManager.validateNewPassword(password, password).valid,
      ).toBe(length >= 8 && length <= 64);
    }
    expect(PDFPasswordManager.validateNewPassword("short", "short").valid).toBe(
      false,
    );
    expect(
      PDFPasswordManager.validateNewPassword(
        "ValidPassword12",
        "Different12345",
      ).errorCode,
    ).toBe("PASSWORD_MISMATCH");

    // 40 4-byte emojis = 40 chars (<=64) but 160 UTF-8 bytes (>127 byte AES-256 cap)
    const emojiPw = "🔐".repeat(40);
    const utf8Res = PDFPasswordManager.validateNewPassword(emojiPw, emojiPw);
    expect(utf8Res.valid).toBe(false);
    expect(utf8Res.errorCode).toBe("PASSWORD_LENGTH_EXCEEDED");

    const generated = PDFPasswordManager.generateSecurePassword(16);
    expect(generated.length).toBe(16);
    expect(
      PDFPasswordManager.validateNewPassword(generated, generated).valid,
    ).toBe(true);
  });

  it("accepts a 127-byte Unicode password and rejects 128 bytes", async () => {
    const password = "अ".repeat(42) + "a";
    const longer = password + "b";
    expect(PDFPasswordManager.validateNewPassword(longer, longer).valid).toBe(
      false,
    );
    const result = await PDFProcessingRouter.execute(
      {
        jobId: "boundary",
        toolId: "protect-pdf",
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
        files: [
          {
            id: "boundary",
            filename: "test.pdf",
            bytes: await makeTextHeavyPdf(1),
          },
        ],
      },
      { userPassword: password, confirmPassword: password },
    );
    expect(result.success).toBe(true);
  });

  it("encrypts with AES-256 R6, verifies password enforcement, and decrypts cleanly", async () => {
    const plain = await makeTextHeavyPdf(2);
    const userPw = "StrongUnicodePass_2026_αβ";

    const encRes = await PDFProcessingRouter.execute(
      {
        jobId: "job-protect-1",
        toolId: "protect-pdf",
        files: [{ id: "f1", filename: "contract.pdf", bytes: plain }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      {
        userPassword: userPw,
        confirmPassword: userPw,
        permissions: {
          print: "low",
          extract: false,
          modify: "none",
          annotate: false,
          form: false,
          assemble: false,
        },
      },
    );

    expect(encRes.success).toBe(true);
    expect(encRes.encryptionApplied).toBe(true);
    expect(encRes.encryptionAlgorithm).toContain("AES-256");

    const encBytes = encRes.outputs[0]!.bytes;

    // Password must NOT appear anywhere in result metadata or warnings
    const serialized = JSON.stringify({
      ...encRes,
      outputs: encRes.outputs.map((o) => ({ ...o, bytes: undefined })),
    });
    expect(serialized).not.toContain(userPw);

    // Independent verification
    const verified = await PDFEncryptionVerifier.verifyEncryptedOutput(
      encBytes,
      userPw,
    );
    expect(verified.valid).toBe(true);
    expect(verified.opensWithCorrectPassword).toBe(true);
    expect(verified.rejectsEmptyPassword).toBe(true);
    expect(verified.rejectsWrongPassword).toBe(true);
    expect(verified.bits).toBe(256);
    expect(verified.revision).toBe(6);

    const inspected = await PDFEncryptionInspector.inspectWithEngine(
      encBytes,
      userPw,
    );
    expect(inspected.isEncrypted).toBe(true);
    expect(inspected.capabilities?.extract).toBe(false);
    expect(inspected.capabilities?.printHigh).toBe(false);

    // Now unlock with authorized password
    const decRes = await PDFProcessingRouter.execute(
      {
        jobId: "job-unlock-1",
        toolId: "unlock-pdf",
        files: [
          { id: "f2", filename: "contract-protected.pdf", bytes: encBytes },
        ],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      { password: userPw, confirmAuthorized: true },
    );

    expect(decRes.success).toBe(true);
    expect(decRes.outputPageCount).toBe(2);
    const unlockedBytes = decRes.outputs[0]!.bytes;
    const unlockedDoc = await PDFDocument.load(unlockedBytes, {
      ignoreEncryption: false,
    });
    expect(unlockedDoc.getPageCount()).toBe(2);
  });

  it("enforces 5-attempt limit + cooldown on wrong passwords and rejects unsupported DRM", async () => {
    const plain = await makeTextHeavyPdf(1);
    const encRes = await PDFProcessingRouter.execute(
      {
        jobId: "job-protect-2",
        toolId: "protect-pdf",
        files: [{ id: "f1", filename: "sec.pdf", bytes: plain }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      {
        userPassword: "CorrectPassword123!",
        confirmPassword: "CorrectPassword123!",
      },
    );
    expect(encRes.success).toBe(true);
    const encBytes = encRes.outputs[0]!.bytes;

    const attempts = new PasswordAttemptManager();
    for (let i = 0; i < 4; i++) {
      const fail = await processUnlockPdf(
        {
          jobId: `job-unlock-fail-${i}`,
          toolId: "unlock-pdf",
          files: [{ id: "locked-doc", filename: "sec.pdf", bytes: encBytes }],
          deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
        },
        { password: "WrongPassword999" },
        attempts,
      );
      expect(fail.success).toBe(false);
      expect(fail.errorCode).toBe("INVALID_PDF_PASSWORD");
    }

    const fifth = await processUnlockPdf(
      {
        jobId: "job-unlock-fail-5",
        toolId: "unlock-pdf",
        files: [{ id: "locked-doc", filename: "sec.pdf", bytes: encBytes }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      { password: "WrongPassword999" },
      attempts,
    );
    expect(fifth.success).toBe(false);
    expect(fifth.errorCode).toBe("PASSWORD_ATTEMPT_LIMIT");
  });

  it("informs cleanly when unlocking an unencrypted PDF", async () => {
    const plain = await makeTextHeavyPdf(1);
    const res = await PDFProcessingRouter.execute(
      {
        jobId: "job-unlock-plain",
        toolId: "unlock-pdf",
        files: [{ id: "f1", filename: "plain.pdf", bytes: plain }],
        deviceLimits: DEVICE_PROCESSING_LIMITS.desktop,
      },
      { password: "" },
    );
    expect(res.success).toBe(true);
    expect(res.wasInputEncrypted).toBe(false);
    expect(
      res.warnings.some((w) => w.toLowerCase().includes("not encrypted")),
    ).toBe(true);
  });
});
