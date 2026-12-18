import { outputSizeLimit } from "@pdftoolkit/config";
import type { PdfCompressionSettings } from "../compression/compression-types";
import type {
  AddPageNumbersSettings,
  ExtractPagesSettings,
  ImagesToPdfSettings,
  OrganizePdfSettings,
  PDFProcessContext,
  PDFProcessResult,
  PdfToImageSettings,
  ProtectPdfSettings,
  RemovePagesSettings,
  RotatePdfSettings,
  SplitPdfSettings,
  UnlockPdfSettings,
} from "./pdf-types";
import {
  processMergePdf,
  type MergePdfSettings,
} from "../processors/merge-pdf";
import { processSplitPdf } from "../processors/split-pdf";
import { processRotatePdf } from "../processors/rotate-pdf";
import { processRemovePages } from "../processors/remove-pages";
import { processExtractPages } from "../processors/extract-pages";
import { processOrganizePdf } from "../processors/organize-pdf";
import { processAddPageNumbers } from "../processors/add-page-numbers";
import { processImagesToPdf } from "../processors/images-to-pdf";
import { processPdfToJpg } from "../processors/pdf-to-jpg";
import { processPdfToPng } from "../processors/pdf-to-png";
import { processCompressPdf } from "../processors/compress-pdf";
import { processProtectPdf } from "../processors/protect-pdf";
import { processUnlockPdf } from "../processors/unlock-pdf";
import { PDFEncryptionEngine } from "../encryption/encryption-engine";
import { PDFOutputVerificationEngine } from "../validation/pdf-output-validator";
import { ZipBundleManager } from "../utils/zip-manager";

export class PDFProcessingRouter {
  static async execute(
    ctx: PDFProcessContext,
    settings: unknown,
  ): Promise<PDFProcessResult> {
    let result: PDFProcessResult;

    switch (ctx.toolId) {
      case "merge-pdf":
        result = await processMergePdf(ctx, settings as MergePdfSettings);
        break;
      case "split-pdf":
        result = await processSplitPdf(ctx, settings as SplitPdfSettings);
        break;
      case "compress-pdf":
        result = await processCompressPdf(
          ctx,
          settings as PdfCompressionSettings,
        );
        break;
      case "rotate-pdf":
        result = await processRotatePdf(ctx, settings as RotatePdfSettings);
        break;
      case "remove-pdf-pages":
        result = await processRemovePages(ctx, settings as RemovePagesSettings);
        break;
      case "extract-pdf-pages":
        result = await processExtractPages(
          ctx,
          settings as ExtractPagesSettings,
        );
        break;
      case "organize-pdf":
        result = await processOrganizePdf(ctx, settings as OrganizePdfSettings);
        break;
      case "add-page-numbers":
        result = await processAddPageNumbers(
          ctx,
          settings as AddPageNumbersSettings,
        );
        break;
      case "jpg-to-pdf":
        result = await processImagesToPdf(
          ctx,
          settings as ImagesToPdfSettings,
          "jpg",
        );
        break;
      case "png-to-pdf":
        result = await processImagesToPdf(
          ctx,
          settings as ImagesToPdfSettings,
          "png",
        );
        break;
      case "pdf-to-jpg":
        result = await processPdfToJpg(
          ctx,
          settings as Omit<PdfToImageSettings, "format">,
        );
        break;
      case "pdf-to-png":
        result = await processPdfToPng(
          ctx,
          settings as Omit<PdfToImageSettings, "format" | "quality">,
        );
        break;
      case "protect-pdf":
        result = await processProtectPdf(ctx, settings as ProtectPdfSettings);
        break;
      case "unlock-pdf":
        result = await processUnlockPdf(ctx, settings as UnlockPdfSettings);
        break;
      default:
        return {
          jobId: ctx.jobId,
          toolId: ctx.toolId,
          success: false,
          outputs: [],
          originalTotalBytes: 0,
          generatedTotalBytes: 0,
          inputPageCount: 0,
          outputPageCount: 0,
          durationMs: 0,
          warnings: [],
          errorCode: "SERVICE_UNAVAILABLE",
          errorMessage: `Tool "${ctx.toolId}" is not currently enabled.`,
        };
    }

    // Optional AES-256 re-protection for PDF-producing tools when an encrypted
    // input PDF was unlocked and the user opted to re-protect the output.
    if (
      result.success &&
      ctx.reprotectPassword &&
      ctx.toolId !== "protect-pdf" &&
      ctx.toolId !== "unlock-pdf"
    ) {
      try {
        for (let i = 0; i < result.outputs.length; i++) {
          const out = result.outputs[i]!;
          if (out.format !== "pdf") continue;
          const encRes = await PDFEncryptionEngine.encryptPdf({
            bytes: out.bytes,
            filename: out.filename,
            userPassword: ctx.reprotectPassword,
            confirmPassword: ctx.reprotectPassword,
            deviceLimits: ctx.deviceLimits,
            signal: ctx.signal,
          });
          result.outputs[i] = {
            ...out,
            bytes: encRes.encryptedBytes,
          };
        }
        result.generatedTotalBytes = result.outputs.reduce(
          (sum, o) => sum + o.bytes.length,
          0,
        );
        result.encryptionApplied = true;
        result.encryptionAlgorithm = "AES-256 (R6)";
      } catch (err) {
        return {
          ...result,
          success: false,
          outputs: [],
          generatedTotalBytes: 0,
          errorCode: "PDF_ENCRYPTION_FAILED",
          errorMessage:
            err instanceof Error
              ? err.message
              : "Failed to re-protect output PDF with AES-256 encryption.",
        };
      }
    }

    const cap = outputSizeLimit(ctx.deviceLimits.maxBatchSizeBytes);
    const tooLarge = (): PDFProcessResult => ({
      ...result,
      success: false,
      outputs: [],
      zipBundle: undefined,
      generatedTotalBytes: 0,
      errorCode: "OUTPUT_SIZE_EXCEEDED",
      errorMessage: "Output exceeds the device size limit.",
    });
    if (result.success && result.generatedTotalBytes > cap) return tooLarge();
    if (result.success && result.outputs.length > 1) {
      const zip = ZipBundleManager.createArchive(
        result.outputs,
        `${ctx.toolId}-outputs.zip`,
      );
      if (zip.bytes.length > cap) return tooLarge();
      const zipCheck = PDFOutputVerificationEngine.verifyZipOutput(
        zip.bytes,
        result.outputs.map((o) => o.filename),
      );
      if (!zipCheck.valid) {
        return {
          ...result,
          success: false,
          errorCode: "ZIP_GENERATION_FAILED",
          errorMessage:
            zipCheck.reason ?? "Generated ZIP archive failed validation.",
        };
      }
      result.zipBundle = zip;
    }

    return result;
  }
}
