import {
  PDFActiveContentInspector,
  PasswordAttemptManager,
  PDFPasswordHandler,
  SecurityValidationPipeline,
} from "@pdftoolkit/security-engine";
import { PDFStructureValidator } from "@pdftoolkit/validation-engine";
import type { DeviceProcessingLimits } from "@pdftoolkit/types";
import { PDFLoadError } from "../core/pdf-loader";
import { QpdfEngineAdapter } from "../wasm/engine-adapter";
import { PDFEncryptionInspector } from "./encryption-inspector";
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
    if (req.bytes.length === 0) {
      throw new PDFLoadError("EMPTY_FILE", "The selected PDF file is 0 bytes.");
    }
    if (req.bytes.length > req.deviceLimits.maxPdfFileSizeBytes) {
      throw new PDFLoadError(
        "FILE_TOO_LARGE",
        "The selected PDF exceeds the device file size limit."
      );
    }

    const encInfo = PDFEncryptionInspector.inspectBytes(req.bytes);
    if (!encInfo.isEncrypted) {
      const security = SecurityValidationPipeline.validateFileBytes({
        bytes: req.bytes,
        filename: req.filename,
        allowedFormats: ["pdf"],
        maxFileSizeBytes: req.deviceLimits.maxPdfFileSizeBytes,
        deviceLimits: req.deviceLimits,
      });
      if (!security.accepted) {
        throw new PDFLoadError(
          (security.errorCode as PDFLoadError["code"] | undefined) ?? "PDF_LOAD_FAILED",
          security.userMessage ?? "PDF failed security validation."
        );
      }
      return {
        decryptedBytes: req.bytes,
        pageCount: security.pdfStructure?.pageCount ?? 1,
        wasEncrypted: false,
        warnings: [
          "This PDF is not encrypted; unlocking is unnecessary.",
          ...security.warnings,
        ],
      };
    }

    if (!encInfo.supported) {
      throw new PDFLoadError(
        "UNSUPPORTED_ENCRYPTION",
        "This PDF uses certificate, DRM, or an unsupported security handler."
      );
    }

    const attempts = req.attemptManager ?? new PasswordAttemptManager();
    const docKey = req.documentKey ?? `${req.filename}-${req.bytes.length}`;
    const handler = new PDFPasswordHandler(attempts);

    let decryptedBytes: Uint8Array | null = null;
    let engineErrorCode: PDFLoadError["code"] | null = null;

    const verifyResult = await handler.verifyWithEngine({
      documentKey: docKey,
      password: req.password,
      engineVerifier: async (pw) => {
        try {
          decryptedBytes = await QpdfEngineAdapter.decrypt(
            req.bytes,
            pw,
            req.signal
          );
          return true;
        } catch (err) {
          if (err instanceof PDFLoadError) {
            if (err.code === "UNSUPPORTED_ENCRYPTION") {
              engineErrorCode = "UNSUPPORTED_ENCRYPTION";
            } else if (err.code === "PROCESSING_CANCELLED") {
              engineErrorCode = "PROCESSING_CANCELLED";
            }
          }
          return false;
        }
      },
    });

    if (engineErrorCode === "UNSUPPORTED_ENCRYPTION") {
      throw new PDFLoadError(
        "UNSUPPORTED_ENCRYPTION",
        "This PDF uses an unsupported encryption algorithm."
      );
    }
    if (engineErrorCode === "PROCESSING_CANCELLED") {
      throw new PDFLoadError("PROCESSING_CANCELLED", "Decryption cancelled.");
    }

    if (verifyResult.locked) {
      throw new PDFLoadError(
        "PASSWORD_ATTEMPT_LIMIT",
        verifyResult.reason ??
          "Maximum password attempts reached. Please wait 60 seconds."
      );
    }

    if (!verifyResult.verified || !decryptedBytes) {
      throw new PDFLoadError(
        "INVALID_PDF_PASSWORD",
        `Incorrect PDF password. ${verifyResult.remainingAttempts} attempt(s) remaining.`
      );
    }

    // Inspect decrypted content for structure, limits, and active content
    const structure = PDFStructureValidator.inspect(decryptedBytes);
    if (!structure.valid) {
      throw new PDFLoadError(
        "MALFORMED_PDF",
        structure.reasons[0] ?? "Decrypted PDF structure could not be verified."
      );
    }
    if (structure.pageCount > req.deviceLimits.maxPdfPagesPerFile) {
      throw new PDFLoadError(
        "PAGE_LIMIT_EXCEEDED",
        `Decrypted PDF has ${structure.pageCount} pages, exceeding the ${req.deviceLimits.maxPdfPagesPerFile} page limit.`
      );
    }

    const active = PDFActiveContentInspector.inspect(decryptedBytes);
    if (!active.safeToProcess) {
      throw new PDFLoadError(
        "UNSUPPORTED_ACTIVE_CONTENT",
        active.rejectedReasons[0] ??
          "Decrypted PDF contains active scripts or disallowed embedded content."
      );
    }

    const verified = await PDFEncryptionVerifier.verifyDecryptedOutput(
      decryptedBytes,
      req.signal
    );
    if (!verified.valid) {
      throw new PDFLoadError(
        "OUTPUT_DECRYPTION_FAILED",
        verified.reason ?? "Unlocked PDF still requires a password or failed validation."
      );
    }

    const warnings = [...active.warnings];
    if (structure.hasDigitalSignature || active.hasDigitalSignatures) {
      warnings.push(
        "Digital signature detected; decrypting this PDF may invalidate the signature."
      );
    }

    return {
      decryptedBytes,
      pageCount: verified.pageCount,
      wasEncrypted: true,
      sourceAlgorithm: encInfo.algorithm,
      warnings: [...new Set(warnings)],
    };
  }
}
