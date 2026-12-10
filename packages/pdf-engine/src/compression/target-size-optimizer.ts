import { COMPRESSION_LIMITS, formatDecimalBytes } from "@pdftoolkit/config";
import { PDFLoadError } from "../core/pdf-loader";
import { PDFOutputVerificationEngine } from "../validation/pdf-output-validator";
import { PDFImageOptimizer } from "./image-optimizer";
import { PDFOptimizationEngine } from "./structural-optimizer";
import type {
  PdfCompressionSettings,
  PdfDocumentAnalysis,
  PdfRenderDpiOption,
} from "./compression-types";

export interface TargetSizeCandidate {
  bytes: Uint8Array;
  quality: number;
  dpi: PdfRenderDpiOption;
  grayscale: boolean;
  strategyLabel: string;
}

export interface TargetSizeOptimizationResult {
  bestBytes: Uint8Array;
  targetBytes: number;
  targetAchieved: boolean;
  targetDifferenceBytes: number;
  iterationsRun: number;
  strategyUsed: string;
  usedOriginalFallback: boolean;
  warnings: string[];
}

const TARGET_CANDIDATE_SCHEDULE: ReadonlyArray<{
  quality: number;
  dpi: PdfRenderDpiOption;
  downsample: boolean;
  recompress: boolean;
  grayscale: boolean;
  label: string;
}> = [
  {
    quality: 100,
    dpi: 200,
    downsample: false,
    recompress: false,
    grayscale: false,
    label: "Lossless Structural Optimization",
  },
  {
    quality: 80,
    dpi: 150,
    downsample: true,
    recompress: true,
    grayscale: false,
    label: "Balanced Image Recompression (Q80, 150 DPI)",
  },
  {
    quality: 65,
    dpi: 150,
    downsample: true,
    recompress: true,
    grayscale: false,
    label: "Medium Compression (Q65, 150 DPI)",
  },
  {
    quality: 50,
    dpi: 96,
    downsample: true,
    recompress: true,
    grayscale: false,
    label: "Compact Downsample (Q50, 96 DPI)",
  },
  {
    quality: 35,
    dpi: 96,
    downsample: true,
    recompress: true,
    grayscale: false,
    label: "High Compression (Q35, 96 DPI)",
  },
  {
    quality: 25,
    dpi: 72,
    downsample: true,
    recompress: true,
    grayscale: false,
    label: "Aggressive Compression (Q25, 72 DPI)",
  },
  {
    quality: 20,
    dpi: 72,
    downsample: true,
    recompress: true,
    grayscale: true,
    label: "Aggressive Grayscale (Q20, 72 DPI)",
  },
  {
    quality: 12,
    dpi: 72,
    downsample: true,
    recompress: true,
    grayscale: true,
    label: "Minimum Quality Floor (Q12, 72 DPI)",
  },
];

export class PDFTargetSizeOptimizer {
  static validateTargetSize(targetBytes: number | undefined): number {
    const resolved = targetBytes ?? COMPRESSION_LIMITS.defaultTargetSizeBytes;
    if (
      !Number.isFinite(resolved) ||
      resolved < COMPRESSION_LIMITS.minTargetSizeBytes ||
      resolved > COMPRESSION_LIMITS.maxTargetSizeBytes
    ) {
      throw new PDFLoadError(
        "TARGET_SIZE_UNREACHABLE",
        `Target size must be between ${formatDecimalBytes(
          COMPRESSION_LIMITS.minTargetSizeBytes
        )} and ${formatDecimalBytes(COMPRESSION_LIMITS.maxTargetSizeBytes)}.`
      );
    }
    return Math.round(resolved);
  }

  static async optimizeToTarget(params: {
    sourceBytes: Uint8Array;
    filename: string;
    analysis: PdfDocumentAnalysis;
    settings: PdfCompressionSettings;
    signal?: AbortSignal;
    deadlineMs?: number;
    onProgress?: (percent: number | null, stage: string) => void;
  }): Promise<TargetSizeOptimizationResult> {
    const targetBytes = this.validateTargetSize(params.settings.targetSizeBytes);
    const maxIterations = Math.min(
      COMPRESSION_LIMITS.maxIterations,
      Math.max(1, params.settings.maxIterations ?? COMPRESSION_LIMITS.defaultIterations)
    );
    const warnings: string[] = [];

    // Step 3: If original is already at or below target, run lossless optimization once
    // and return whichever is smaller without degrading quality.
    if (params.sourceBytes.length <= targetBytes) {
      const lossless = await PDFOptimizationEngine.optimizeStructure(
        params.sourceBytes,
        {
          removeMetadata: params.settings.removeMetadata ?? true,
          removeUnusedObjects: params.settings.removeUnusedObjects ?? true,
          deduplicateResources: params.settings.deduplicateResources ?? true,
          compressStreams: true,
          signal: params.signal,
        }
      );
      const best =
        lossless.bytes.length <= params.sourceBytes.length
          ? lossless.bytes
          : params.sourceBytes;

      return {
        bestBytes: best,
        targetBytes,
        targetAchieved: true,
        targetDifferenceBytes: best.length - targetBytes,
        iterationsRun: 1,
        strategyUsed: "Original already below target (lossless pass applied)",
        usedOriginalFallback: best === params.sourceBytes,
        warnings: [
          `Original PDF (${formatDecimalBytes(
            params.sourceBytes.length
          )}) already meets the ${formatDecimalBytes(targetBytes)} target.`,
          ...lossless.warnings,
        ],
      };
    }

    let bestMeetingTarget: { bytes: Uint8Array; label: string; quality: number } | null =
      null;
    let smallestValid: { bytes: Uint8Array; label: string } | null = null;
    let iterationsRun = 0;

    // Limit schedule to maxIterations; if document has no embedded images,
    // image quality sweeps won't alter size so stop after structural + 1 pass.
    const schedule =
      params.analysis.embeddedImages.length === 0
        ? TARGET_CANDIDATE_SCHEDULE.slice(0, 1)
        : TARGET_CANDIDATE_SCHEDULE.slice(0, maxIterations);

    for (let i = 0; i < schedule.length; i++) {
      if (params.signal?.aborted) {
        throw new PDFLoadError("PROCESSING_CANCELLED", "Compression cancelled.");
      }
      if (params.deadlineMs && Date.now() >= params.deadlineMs) {
        warnings.push(
          "Compression reached the job time budget; returning the smallest valid output generated so far."
        );
        break;
      }

      const step = schedule[i]!;
      iterationsRun++;
      params.onProgress?.(
        Math.round(15 + ((i + 1) / schedule.length) * 75),
        `Target optimization pass ${iterationsRun}/${schedule.length} (${step.label})...`
      );

      try {
        // Always build candidate from original sourceBytes (never double-degrade!)
        let candidateBytes = params.sourceBytes;

        if (step.recompress && params.analysis.embeddedImages.length > 0) {
          const imgRes = await PDFImageOptimizer.optimizeEmbeddedImages(
            candidateBytes,
            {
              imageQuality: step.quality,
              targetDpi: step.dpi,
              grayscale: params.settings.grayscale ?? step.grayscale,
              downsampleImages: step.downsample,
              recompressImages: true,
              signal: params.signal,
            }
          );
          candidateBytes = imgRes.bytes;
        }

        const structRes = await PDFOptimizationEngine.optimizeStructure(
          candidateBytes,
          {
            removeMetadata: params.settings.removeMetadata ?? true,
            removeUnusedObjects: params.settings.removeUnusedObjects ?? true,
            deduplicateResources: params.settings.deduplicateResources ?? true,
            compressStreams: true,
            signal: params.signal,
          }
        );
        candidateBytes = structRes.bytes;

        const verified = await PDFOutputVerificationEngine.verifyPdfOutput({
          bytes: candidateBytes,
          filename: params.filename,
          expectedPageCount: params.analysis.pageCount,
          expectEncrypted: false,
          signal: params.signal,
        });

        if (!verified.valid) {
          continue;
        }

        if (!smallestValid || candidateBytes.length < smallestValid.bytes.length) {
          smallestValid = { bytes: candidateBytes, label: step.label };
        }

        if (candidateBytes.length <= targetBytes) {
          if (
            !bestMeetingTarget ||
            step.quality > bestMeetingTarget.quality
          ) {
            bestMeetingTarget = {
              bytes: candidateBytes,
              label: step.label,
              quality: step.quality,
            };
          }
          // First valid pass in descending-quality schedule IS the highest quality meeting target
          break;
        }
      } catch (err) {
        if (err instanceof PDFLoadError && err.code === "PROCESSING_CANCELLED") {
          throw err;
        }
        // Skip failed candidate and continue bounded search
      }
    }

    if (bestMeetingTarget) {
      return {
        bestBytes: bestMeetingTarget.bytes,
        targetBytes,
        targetAchieved: true,
        targetDifferenceBytes: bestMeetingTarget.bytes.length - targetBytes,
        iterationsRun,
        strategyUsed: bestMeetingTarget.label,
        usedOriginalFallback: false,
        warnings,
      };
    }

    // Never return a larger output than original if original was already smaller than smallestValid
    if (!smallestValid || smallestValid.bytes.length >= params.sourceBytes.length) {
      const fallbackBytes = params.sourceBytes;
      const diff = fallbackBytes.length - targetBytes;
      warnings.push(
        `Requested ${formatDecimalBytes(
          targetBytes
        )} target could not be achieved without unacceptable quality loss or rasterization. Original size (${formatDecimalBytes(
          fallbackBytes.length
        )}) is ${formatDecimalBytes(diff)} above target.`
      );
      return {
        bestBytes: fallbackBytes,
        targetBytes,
        targetAchieved: false,
        targetDifferenceBytes: diff,
        iterationsRun,
        strategyUsed: "Original retained (already compact / text-heavy)",
        usedOriginalFallback: true,
        warnings,
      };
    }

    const diff = smallestValid.bytes.length - targetBytes;
    warnings.push(
      `Target size of ${formatDecimalBytes(
        targetBytes
      )} could not be reached within quality and resource limits. Smallest valid output is ${formatDecimalBytes(
        smallestValid.bytes.length
      )} (+${formatDecimalBytes(diff)} over target).`
    );

    return {
      bestBytes: smallestValid.bytes,
      targetBytes,
      targetAchieved: false,
      targetDifferenceBytes: diff,
      iterationsRun,
      strategyUsed: smallestValid.label,
      usedOriginalFallback: false,
      warnings,
    };
  }
}
