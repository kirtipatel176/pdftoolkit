import {
  formatDecimalBytes,
  GLOBAL_PROCESSING_LIMITS,
  TOOL_SPECIFIC_LIMITS,
} from "@pdftoolkit/config";
import type { DeviceProcessingLimits, ToolDefinition } from "@pdftoolkit/types";

export function getPdfToolInputLimits(
  tool: ToolDefinition,
  device: DeviceProcessingLimits,
) {
  const pdfInput = tool.inputFormats.includes("pdf");
  const maxFiles = Math.min(tool.limits.maxFiles, device.maxFilesPerBatch);
  const maxFileSizeBytes = Math.min(
    tool.limits.maxFileSizeBytes,
    device.maxPdfFileSizeBytes,
    pdfInput ? Infinity : device.maxImageFileSizeBytes,
  );
  const maxBatchSizeBytes = Math.min(
    tool.limits.maxBatchSizeBytes,
    device.maxBatchSizeBytes,
  );
  const limits = [
    maxFiles > 1 ? `Up to ${maxFiles} files` : "1 file",
    `${formatDecimalBytes(maxFileSizeBytes)} per file`,
  ];
  if (maxFiles > 1)
    limits.push(`${formatDecimalBytes(maxBatchSizeBytes)} total`);
  if (pdfInput) {
    const maxPages = Math.min(
      tool.limits.maxPagesPerFile ?? Infinity,
      device.maxPdfPagesPerFile,
    );
    limits.push(`${maxPages} pages per file`);
  } else if (tool.category === "image") {
    const maxMp = Math.min(
      tool.limits.maxMegapixels ?? Infinity,
      device.maxImageMegapixels,
    );
    if (Number.isFinite(maxMp)) {
      limits.push(`Up to ${maxMp} MP (${GLOBAL_PROCESSING_LIMITS.maxImageWidthPx.toLocaleString()}×${GLOBAL_PROCESSING_LIMITS.maxImageHeightPx.toLocaleString()} px max)`);
    }
  }
  if (tool.id === "merge-pdf") {
    limits.push(
      `${GLOBAL_PROCESSING_LIMITS.maxCombinedPdfPages} pages in the merged PDF`,
    );
  } else if (tool.id === "compress-pdf") {
    limits.push(
      `${TOOL_SPECIFIC_LIMITS[tool.id]!.maxCombinedPages} pages combined`,
    );
  } else if (tool.id === "pdf-to-jpg" || tool.id === "pdf-to-png") {
    const renderLimit = Math.min(
      device.maxPdfPagesPerFile,
      TOOL_SPECIFIC_LIMITS[tool.id]!.maxPagesPerFile!,
    );
    limits.push(`Export up to ${renderLimit} pages`);
  }

  return {
    maxFiles,
    maxFileSizeBytes,
    maxBatchSizeBytes,
    text: limits.join(" · "),
  };
}
