import { GLOBAL_PROCESSING_LIMITS, TOOL_SPECIFIC_LIMITS } from "@pdftoolkit/config";
import type { DeviceProcessingLimits, SecurityErrorCode } from "@pdftoolkit/types";

export interface BatchCheckResult {
  valid: boolean;
  errorCode?: SecurityErrorCode;
  reason?: string;
}

export class BatchValidator {
  static validateBatch(params: {
    toolId: string;
    fileSizesBytes: readonly number[];
    pdfPageCounts?: readonly number[];
    deviceLimits: DeviceProcessingLimits;
  }): BatchCheckResult {
    const toolLimit = TOOL_SPECIFIC_LIMITS[params.toolId];
    const maxFiles = Math.min(
      params.deviceLimits.maxFilesPerBatch,
      toolLimit?.maxFiles ?? params.deviceLimits.maxFilesPerBatch
    );

    if (params.fileSizesBytes.length > maxFiles) {
      return {
        valid: false,
        errorCode: "FILE_COUNT_EXCEEDED",
        reason: `Maximum ${maxFiles} files allowed for this tool and device.`,
      };
    }

    const totalBytes = params.fileSizesBytes.reduce((sum, b) => sum + b, 0);
    if (totalBytes > params.deviceLimits.maxBatchSizeBytes) {
      return {
        valid: false,
        errorCode: "BATCH_LIMIT_EXCEEDED",
        reason: "Combined file size exceeds the allowed batch limit.",
      };
    }

    if (params.pdfPageCounts && params.pdfPageCounts.length > 0) {
      const maxPerFile = Math.min(
        params.deviceLimits.maxPdfPagesPerFile,
        toolLimit?.maxPagesPerFile ?? params.deviceLimits.maxPdfPagesPerFile
      );
      for (const pages of params.pdfPageCounts) {
        if (pages > maxPerFile) {
          return {
            valid: false,
            errorCode: "PAGE_LIMIT_EXCEEDED",
            reason: `A PDF has ${pages} pages, exceeding the ${maxPerFile} page limit.`,
          };
        }
      }

      const combinedPages = params.pdfPageCounts.reduce((s, p) => s + p, 0);
      const maxCombined = toolLimit?.maxCombinedPages ?? GLOBAL_PROCESSING_LIMITS.maxCombinedPdfPages;
      if (combinedPages > maxCombined) {
        return {
          valid: false,
          errorCode: "PAGE_LIMIT_EXCEEDED",
          reason: `Combined page count (${combinedPages}) exceeds ${maxCombined} pages.`,
        };
      }
    }

    return { valid: true };
  }
}
