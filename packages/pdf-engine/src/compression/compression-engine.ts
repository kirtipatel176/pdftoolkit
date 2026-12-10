import { COMPRESSION_LIMITS } from "@pdftoolkit/config";
import { SecurityValidationPipeline } from "@pdftoolkit/security-engine";
import { FilenameSanitizer } from "@pdftoolkit/validation-engine";
import type { DeviceProcessingLimits } from "@pdftoolkit/types";
import { PDFLoadError } from "../core/pdf-loader";
import { PDFDecryptionEngine } from "../encryption/decryption-engine";
import { PDFEncryptionInspector } from "../encryption/encryption-inspector";
import { PDFRenderingEngine } from "../rendering/pdf-renderer";
import { PDFOutputVerificationEngine } from "../validation/pdf-output-validator";
import { PDFCompressionStrategyManager } from "./compression-strategy";
import { PDFImageOptimizer } from "./image-optimizer";
import { PDFOptimizationEngine } from "./structural-optimizer";
import { PDFTargetSizeOptimizer } from "./target-size-optimizer";
import type {
  CompressionFileReport,
  PdfCompressionSettings,
  PdfDocumentAnalysis,
} from "./compression-types";
import { PDFDocument } from "pdf-lib";

export interface CompressSinglePdfResult {
  outputBytes: Uint8Array;
  outputFilename: string;
  report: CompressionFileReport;
  analysis: PdfDocumentAnalysis;
  wasEncrypted: boolean;
}

export class PDFCompressionEngine {
  static async compressSingleFile(params: {
    fileId: string;
    filename: string;
    bytes: Uint8Array;
    settings: PdfCompressionSettings;
    password?: string;
    deviceLimits: DeviceProcessingLimits;
    signal?: AbortSignal;
    onProgress?: (percent: number | null, stage: string) => void;
  }): Promise<CompressSinglePdfResult> {
    const startedAt = Date.now();
    const deadlineMs =
      startedAt + params.deviceLimits.maxProcessingDurationSeconds * 1000;
    const warnings: string[] = [];

    let workingInputBytes = params.bytes;
    let wasEncrypted = false;

    const encInfo = PDFEncryptionInspector.inspectBytes(params.bytes);
    if (encInfo.isEncrypted) {
      if (!encInfo.supported) {
        throw new PDFLoadError(
          "UNSUPPORTED_ENCRYPTION",
          "This PDF uses unsupported DRM or certificate protection."
        );
      }
      if (!params.password) {
        throw new PDFLoadError(
          "PDF_PASSWORD_REQUIRED",
          `PDF "${params.filename}" is password-protected. Unlock it before compressing.`
        );
      }
      const decrypted = await PDFDecryptionEngine.decryptPdf({
        bytes: params.bytes,
        filename: params.filename,
        password: params.password,
        deviceLimits: params.deviceLimits,
        signal: params.signal,
      });
      workingInputBytes = decrypted.decryptedBytes;
      wasEncrypted = decrypted.wasEncrypted;
      warnings.push(
        "Encrypted input PDF was unlocked for compression; the compressed output is unencrypted unless you re-protect it.",
        ...decrypted.warnings
      );
    }

    const security = SecurityValidationPipeline.validateFileBytes({
      bytes: workingInputBytes,
      filename: params.filename,
      allowedFormats: ["pdf"],
      maxFileSizeBytes: params.deviceLimits.maxPdfFileSizeBytes,
      deviceLimits: params.deviceLimits,
    });
    if (!security.accepted) {
      throw new PDFLoadError(
        (security.errorCode as PDFLoadError["code"] | undefined) ?? "PDF_LOAD_FAILED",
        security.userMessage ?? "PDF failed security validation."
      );
    }
    warnings.push(...security.warnings);

    params.onProgress?.(10, `Analyzing ${params.filename}...`);
    const analysis = await PDFCompressionStrategyManager.analyzeDocument(
      workingInputBytes,
      undefined,
      params.signal
    );
    warnings.push(...analysis.warnings);

    if (analysis.pageCount > COMPRESSION_LIMITS.maxCombinedPages) {
      throw new PDFLoadError(
        "PAGE_LIMIT_EXCEEDED",
        `PDF has ${analysis.pageCount} pages, exceeding the ${COMPRESSION_LIMITS.maxCombinedPages} page compression limit.`
      );
    }

    const outName = FilenameSanitizer.sanitize(
      params.settings.outputFilename ||
        params.filename.replace(/\.pdf$/i, "") + "-compressed.pdf",
      "pdf"
    );

    let finalBytes: Uint8Array;
    let strategyUsed: string;
    let iterationsRun = 1;
    let targetSizeBytes: number | undefined;
    let targetAchieved: boolean | undefined;
    let targetDifferenceBytes: number | undefined;
    let usedRasterFallback = false;

    if (params.settings.mode === "custom-target-size") {
      const targetRes = await PDFTargetSizeOptimizer.optimizeToTarget({
        sourceBytes: workingInputBytes,
        filename: outName,
        analysis,
        settings: params.settings,
        signal: params.signal,
        deadlineMs,
        onProgress: params.onProgress,
      });
      finalBytes = targetRes.bestBytes;
      strategyUsed = targetRes.strategyUsed;
      iterationsRun = targetRes.iterationsRun;
      targetSizeBytes = targetRes.targetBytes;
      targetAchieved = targetRes.targetAchieved;
      targetDifferenceBytes = targetRes.targetDifferenceBytes;
      warnings.push(...targetRes.warnings);
    } else {
      const resolved = PDFCompressionStrategyManager.resolveSettingsForMode(
        params.settings,
        analysis
      );
      strategyUsed = resolved.strategyLabel;
      let candidate = workingInputBytes;

      if (resolved.recompressImages && analysis.embeddedImages.length > 0) {
        params.onProgress?.(35, `Optimizing embedded images in ${params.filename}...`);
        const imgOut = await PDFImageOptimizer.optimizeEmbeddedImages(candidate, {
          imageQuality: resolved.imageQuality,
          targetDpi: resolved.imageDpi,
          grayscale: resolved.grayscale,
          downsampleImages: resolved.downsampleImages,
          recompressImages: true,
          signal: params.signal,
        });
        candidate = imgOut.bytes;
      }

      params.onProgress?.(65, `Optimizing PDF structure for ${params.filename}...`);
      const structOut = await PDFOptimizationEngine.optimizeStructure(candidate, {
        removeMetadata: resolved.removeMetadata,
        removeUnusedObjects: resolved.removeUnusedObjects,
        deduplicateResources: resolved.deduplicateResources,
        compressStreams: resolved.compressStreams,
        signal: params.signal,
      });
      candidate = structOut.bytes;
      warnings.push(...structOut.warnings);

      // Optional explicitly-consented rasterized fallback if requested and standard
      // structure-preserving compression yielded no reduction in maximum-compression mode
      if (
        resolved.allowRasterizeFallback &&
        candidate.length >= workingInputBytes.length * 0.95 &&
        (typeof document !== "undefined" || typeof OffscreenCanvas !== "undefined")
      ) {
        params.onProgress?.(
          80,
          `Applying consented rasterized compression for ${params.filename}...`
        );
        const pageNums = Array.from(
          { length: Math.min(analysis.pageCount, 50) },
          (_, i) => i + 1
        );
        if (analysis.pageCount <= 50) {
          const rendered = await PDFRenderingEngine.renderPagesToImages({
            pdfBytes: workingInputBytes,
            pageNumbers: pageNums,
            dpi: resolved.imageDpi,
            format: "jpg",
            quality: resolved.imageQuality,
            signal: params.signal,
          });
          const rasterDoc = await PDFDocument.create();
          for (const item of rendered) {
            const img = await rasterDoc.embedJpg(item.bytes);
            const ptW = (item.width / resolved.imageDpi) * 72;
            const ptH = (item.height / resolved.imageDpi) * 72;
            const p = rasterDoc.addPage([ptW, ptH]);
            p.drawImage(img, { x: 0, y: 0, width: ptW, height: ptH });
          }
          const rasterBytes = await rasterDoc.save({ useObjectStreams: true });
          if (rasterBytes.length < candidate.length) {
            candidate = rasterBytes;
            usedRasterFallback = true;
            warnings.push(
              "Consented rasterized compression was applied; searchable text, links, and form fields were flattened into page images."
            );
          }
        }
      }

      if (candidate.length > workingInputBytes.length) {
        warnings.push(
          "Compressed candidate was larger than the original PDF; keeping the original compact structure."
        );
        finalBytes = workingInputBytes;
      } else {
        finalBytes = candidate;
      }
    }

    params.onProgress?.(92, `Verifying compressed output for ${params.filename}...`);
    const verification = await PDFOutputVerificationEngine.verifyPdfOutput({
      bytes: finalBytes,
      filename: outName,
      expectedPageCount: analysis.pageCount,
      expectEncrypted: false,
      signal: params.signal,
    });
    if (!verification.valid) {
      throw new PDFLoadError(
        "OUTPUT_VALIDATION_FAILED",
        verification.reason ?? "Compressed PDF failed output verification."
      );
    }

    const originalBytes = params.bytes.length;
    const compressedBytes = finalBytes.length;
    const savedBytes = originalBytes - compressedBytes;
    const reductionPercent =
      originalBytes > 0
        ? Number(((savedBytes / originalBytes) * 100).toFixed(1))
        : 0;

    return {
      outputBytes: finalBytes,
      outputFilename: outName,
      analysis,
      wasEncrypted,
      report: {
        fileId: params.fileId,
        filename: params.filename,
        outputFilename: outName,
        originalBytes,
        compressedBytes,
        savedBytes,
        reductionPercent,
        targetSizeBytes,
        targetAchieved,
        targetDifferenceBytes,
        originalPageCount: analysis.pageCount,
        outputPageCount: analysis.pageCount,
        classification: analysis.classification,
        strategyUsed,
        iterationsRun,
        usedRasterFallback,
        durationMs: Date.now() - startedAt,
        warnings: [...new Set(warnings)],
      },
    };
  }
}
