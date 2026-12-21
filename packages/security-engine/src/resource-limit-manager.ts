import { PHASE3_SECURITY_LIMITS } from "@pdftoolkit/config";
import type { PDFStructureInspection } from "@pdftoolkit/types";

export class PDFResourceLimitManager {
  static validateStructureResources(inspection: PDFStructureInspection): {
    allowed: boolean;
    reason?: string;
  } {
    if (inspection.objectCount > PHASE3_SECURITY_LIMITS.maxPdfObjects) {
      return {
        allowed: false,
        reason: `PDF object count (${inspection.objectCount}) exceeds ${PHASE3_SECURITY_LIMITS.maxPdfObjects}.`,
      };
    }
    if (inspection.maxNestingDepth > PHASE3_SECURITY_LIMITS.maxNestingDepth) {
      return {
        allowed: false,
        reason: `PDF nesting depth (${inspection.maxNestingDepth}) exceeds ${PHASE3_SECURITY_LIMITS.maxNestingDepth}.`,
      };
    }
    if (
      inspection.maxStreamLengthBytes >
      PHASE3_SECURITY_LIMITS.maxDecodedStreamBytes
    ) {
      return {
        allowed: false,
        reason: "PDF stream exceeds 64 MB decoded stream limit.",
      };
    }
    if (
      inspection.totalStreamLengthBytes >
      PHASE3_SECURITY_LIMITS.maxTotalDecodedDataBytes
    ) {
      return {
        allowed: false,
        reason: "Total PDF decoded stream data exceeds 256 MB limit.",
      };
    }
    return { allowed: true };
  }

  static validateRenderPixels(
    width: number,
    height: number,
    pageCount: number,
  ): { allowed: boolean; reason?: string } {
    const perPage = width * height;
    if (perPage > PHASE3_SECURITY_LIMITS.maxRenderedPixelsPerPage) {
      return {
        allowed: false,
        reason: "Rendered page exceeds 20 megapixel limit.",
      };
    }
    if (
      perPage * pageCount >
      PHASE3_SECURITY_LIMITS.maxTotalRenderedPixelsPerJob
    ) {
      return {
        allowed: false,
        reason: "Total rendered pixels for job exceed 200 megapixel limit.",
      };
    }
    return { allowed: true };
  }
}
