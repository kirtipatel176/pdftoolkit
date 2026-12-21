import {
  COMPRESSION_LIMITS,
  formatDecimalBytes,
  kbToBytes,
  mbToBytes,
  SECURITY_LIMITS,
} from "@pdftoolkit/config";
import type {
  ProcessingErrorCode,
  ProcessingErrorInfo,
} from "@pdftoolkit/types";

type Placement = "inline-settings" | "workspace-banner" | "file";
type Copy = readonly [
  title: string,
  message: string,
  hint: string,
  placement?: Placement,
  retry?: boolean,
];

const unknownError: Copy = [
  "We couldn’t complete this task",
  "Something unexpected interrupted processing.",
  "Try again. If it happens again, choose another file.",
  "workspace-banner",
  true,
];

const damagedPdf: Copy = [
  "We couldn’t read this PDF",
  "The document is damaged or uses a PDF feature this tool can’t read.",
  "Open it in your PDF viewer and export a new copy, or choose another PDF.",
  "file",
];

const passwordRequired: Copy = [
  "This PDF needs a password",
  "The PDF is protected against opening.",
  "Enter the document’s current password to continue.",
  "file",
];

const incorrectPassword: Copy = [
  "Incorrect password",
  "The password you entered did not unlock this PDF.",
  "Check the password and try again.",
  "inline-settings",
];

const timedOut: Copy = [
  "Processing took too long",
  "The job reached the processing time limit.",
  "Try a smaller file, fewer pages, or fewer files at a time.",
  "workspace-banner",
  true,
];

const cannotVerifyOutput: Copy = [
  "We couldn’t verify the new file",
  "The result did not pass the final checks.",
  "Try different settings or use a fresh copy of the original.",
];

const copy: Partial<Record<ProcessingErrorCode, Copy>> = {
  SERVICE_UNAVAILABLE: unknownError,
  FILE_READ_FAILED: [
    "We couldn’t read this file",
    "The browser couldn’t access the selected file.",
    "Choose the file again or save a local copy first.",
    "file",
  ],
  EMPTY_FILE: [
    "This file is empty",
    "The selected file contains no data.",
    "Choose a file with content or export a new copy.",
    "file",
  ],
  FILE_TOO_LARGE: [
    "This file is too large",
    "The selected file exceeds the size allowed on your device.",
    "Choose a smaller file.",
    "file",
  ],
  UNSUPPORTED_FORMAT: [
    "This file type isn’t supported",
    "The selected file is in a format this tool doesn’t accept.",
    "Choose a file in one of the supported formats.",
    "file",
  ],
  INVALID_FILE_SIGNATURE: [
    "This file’s contents don’t match its type",
    "The file may have the wrong extension or may be damaged.",
    "Export it again in a supported format and choose the new copy.",
    "file",
  ],
  MALFORMED_FILE: [
    "We couldn’t read this file",
    "The file appears damaged or incomplete.",
    "Export a fresh copy and choose it again.",
    "file",
  ],
  TOO_MANY_FILES: [
    "Too many files selected",
    "The selection exceeds the file count for this tool and device.",
    "Select fewer files and try again.",
  ],
  FILE_COUNT_EXCEEDED: [
    "Too many files selected",
    "The selection exceeds the file count for this tool and device.",
    "Select fewer files and try again.",
  ],
  MINIMUM_FILES_REQUIRED: [
    "Add another PDF",
    "You need at least two PDFs to combine them into one document.",
    "Use Add more files to choose another PDF.",
  ],
  BATCH_LIMIT_EXCEEDED: [
    "These files are too large together",
    "The files exceed the total size allowed on this device.",
    "Choose fewer or smaller files.",
  ],
  PAGE_LIMIT_EXCEEDED: [
    "There are too many pages",
    "This file or selection is over the page limit for this operation.",
    "Choose fewer pages or split the PDF into smaller documents.",
    "file",
  ],
  INVALID_PAGE_RANGE: [
    "Check your page range",
    "The range is incomplete, repeats pages, or includes pages outside the PDF.",
    "Enter single pages or ranges such as 1-3, 5.",
    "inline-settings",
  ],
  INVALID_PAGE_SELECTION: [
    "Select at least one page",
    "There are no pages selected for this action.",
    "Use the page list to select the pages you need.",
    "inline-settings",
  ],
  EMPTY_OUTPUT_DOCUMENT: [
    "Keep at least one page",
    "A PDF must contain at least one page.",
    "Leave at least one page in the document.",
    "inline-settings",
  ],
  INVALID_TARGET_SIZE: [
    "Enter a valid target size",
    "The target is missing or outside the supported size range.",
    "Enter a number from 10 KB to 20 MB.",
    "inline-settings",
  ],
  TARGET_SIZE_UNREACHABLE: [
    "This target couldn’t be reached",
    "The selected settings couldn’t produce a file within the requested size.",
    "Try a larger target or stronger compression. Stronger compression may reduce image quality.",
    "inline-settings",
  ],
  INVALID_OUTPUT_FILENAME: [
    "Choose a valid filename",
    "The name contains characters the browser can’t use for a file.",
    "Use a short name with letters, numbers, spaces, hyphens, or underscores.",
    "inline-settings",
  ],
  CORRUPTED_PDF: damagedPdf,
  MALFORMED_PDF: damagedPdf,
  PDF_LOAD_FAILED: damagedPdf,
  PASSWORD_PROTECTED_PDF: passwordRequired,
  PDF_PASSWORD_REQUIRED: passwordRequired,
  INVALID_PDF_PASSWORD: incorrectPassword,
  INCORRECT_PASSWORD: incorrectPassword,
  PASSWORD_MISMATCH: [
    "Passwords don’t match",
    "The confirmation differs from the password you entered.",
    "Enter the same password in both fields.",
    "inline-settings",
  ],
  PASSWORD_LENGTH_EXCEEDED: [
    "Check your password length",
    "The password is shorter or longer than this tool supports.",
    "Use the length shown beside the password field.",
    "inline-settings",
  ],
  PASSWORD_ATTEMPT_LIMIT: [
    "Wait before trying another password",
    "There have been too many unsuccessful attempts.",
    `Wait ${SECURITY_LIMITS.passwordRetryCooldownSeconds} seconds and check the password.`,
    "inline-settings",
  ],
  UNSUPPORTED_ENCRYPTION: [
    "This protection type isn’t supported",
    "This PDF uses a type of protection this tool can’t open.",
    "If you have permission, ask the owner for a supported copy.",
    "file",
  ],
  UNSUPPORTED_ACTIVE_CONTENT: [
    "Unsafe PDF rejected",
    "This PDF can launch programs or contains an embedded executable, so it was rejected.",
    "Export a static PDF from a trusted viewer or choose another file.",
    "file",
  ],
  UNSAFE_DOCUMENT: [
    "We couldn’t accept this file",
    "The file didn’t pass the safety checks for this tool.",
    "Choose a new copy from a trusted source.",
    "file",
  ],
  PIXEL_LIMIT_EXCEEDED: [
    "The image resolution is too high",
    "This selection exceeds the number of pixels this tool can handle.",
    "Choose a lower resolution, fewer pages, or smaller images.",
  ],
  INVALID_IMAGE_DIMENSIONS: [
    "The image dimensions aren’t supported",
    "The image is too wide, too tall, or has invalid dimensions.",
    "Resize the image or export a fresh JPG or PNG.",
    "file",
  ],
  RESOURCE_LIMIT_EXCEEDED: [
    "This file exceeds the processing limits",
    "The document is too large or complex for this operation.",
    "Try a simpler file or split the document into smaller parts.",
    "file",
  ],
  OUTPUT_SIZE_EXCEEDED: [
    "The output would be too large",
    "The generated file exceeds the output size limit.",
    "Use fewer files, fewer pages, or a lower image resolution.",
  ],
  PROCESSING_TIMEOUT: timedOut,
  COMPRESSION_TIMEOUT: timedOut,
  PROCESSING_CANCELLED: [
    "Processing cancelled",
    "The job stopped before it finished.",
    "Your files are still here. Adjust the settings or try again.",
    "workspace-banner",
    true,
  ],
  WASM_INITIALIZATION_FAILED: [
    "The PDF tools couldn’t start",
    "The browser couldn’t start a component required for this operation.",
    "Try again or use another up-to-date browser.",
    "workspace-banner",
    true,
  ],
  PDF_OPTIMIZER_UNAVAILABLE: [
    "The PDF optimizer is unavailable",
    "The compression component couldn’t start in this browser.",
    "Try again or use another up-to-date browser.",
    "workspace-banner",
    true,
  ],
  WORKER_EXECUTION_FAILED: [
    "Processing stopped unexpectedly",
    "The browser’s processing task stopped before it returned a result.",
    "Try again with the same files or switch to a smaller document.",
    "workspace-banner",
    true,
  ],
  DOWNLOAD_FAILED: [
    "Your file is ready, but the download didn’t start",
    "The browser couldn’t start downloading the generated file.",
    "Retry the download while this tab is open.",
    "workspace-banner",
    true,
  ],
  DOWNLOAD_EXPIRED: [
    "This file has expired",
    "The temporary copy is no longer available.",
    "Run the tool again to create a new copy.",
  ],
  OUTPUT_VALIDATION_FAILED: cannotVerifyOutput,
  OUTPUT_ENCRYPTION_MISMATCH: cannotVerifyOutput,
  OUTPUT_DECRYPTION_FAILED: cannotVerifyOutput,
  PDF_MERGE_FAILED: [
    "We couldn’t merge these PDFs",
    "The files couldn’t be combined with the current selection.",
    "Check the files and page ranges, then try again.",
    "workspace-banner",
    true,
  ],
  PDF_SPLIT_FAILED: [
    "We couldn’t split this PDF",
    "The selected parts couldn’t be created.",
    "Review the page selection or try another copy.",
    "workspace-banner",
    true,
  ],
  PDF_COMPRESSION_FAILED: [
    "We couldn’t compress this PDF",
    "Compression stopped before a valid output was created.",
    "Change compression settings or choose a new copy.",
    "workspace-banner",
    true,
  ],
  PDF_RENDER_FAILED: [
    "We couldn’t convert these pages to images",
    "The browser couldn’t render one or more pages.",
    "Try fewer pages or a lower resolution.",
    "workspace-banner",
    true,
  ],
  IMAGE_EMBED_FAILED: [
    "We couldn’t add an image to the PDF",
    "One or more images couldn’t be opened or included.",
    "Export an image again in the supported format or choose another copy.",
    "workspace-banner",
    true,
  ],
  PDF_ROTATION_FAILED: [
    "We couldn’t rotate these pages",
    "The rotated file couldn’t be generated.",
    "Check the selected pages or try another copy.",
    "workspace-banner",
    true,
  ],
  PDF_PAGE_REMOVAL_FAILED: [
    "We couldn’t remove these pages",
    "The edited PDF couldn’t be generated.",
    "Leave at least one page or try another copy.",
    "workspace-banner",
    true,
  ],
  PDF_EXTRACTION_FAILED: [
    "We couldn’t extract these pages",
    "The selected pages couldn’t be saved as a new file.",
    "Check the selection or choose another copy.",
    "workspace-banner",
    true,
  ],
  PDF_ORGANIZATION_FAILED: [
    "We couldn’t save the page order",
    "The updated PDF couldn’t be generated.",
    "Check the page order or try another copy.",
    "workspace-banner",
    true,
  ],
  PDF_NUMBERING_FAILED: [
    "We couldn’t add page numbers",
    "The numbered PDF couldn’t be generated.",
    "Review the page numbers and placement, or try another copy.",
    "workspace-banner",
    true,
  ],
  PDF_ENCRYPTION_FAILED: [
    "We couldn’t protect this PDF",
    "A protected copy couldn’t be created.",
    "Check the password requirements or try another copy.",
    "workspace-banner",
    true,
  ],
  PDF_DECRYPTION_FAILED: [
    "We couldn’t unlock this PDF",
    "An unlocked copy couldn’t be created.",
    "Open the original in a PDF viewer or ask the owner for a fresh copy.",
    "workspace-banner",
    true,
  ],
  ZIP_GENERATION_FAILED: [
    "We couldn’t create a ZIP",
    "The files couldn’t be combined into a single archive.",
    "Try fewer files or pages.",
    "workspace-banner",
    true,
  ],
  UNSUPPORTED_PDF_FEATURE: [
    "This PDF uses an unsupported feature",
    "This tool can’t handle part of the document.",
    "Export a fresh copy from your PDF viewer.",
    "file",
  ],
  IMAGE_LOAD_FAILED: [
    "We couldn’t open this image",
    "The image could not be decoded in this browser.",
    "Check that the file is not damaged or export a fresh JPG, PNG, or WebP copy.",
    "file",
  ],
  IMAGE_COMPRESSION_FAILED: [
    "We couldn’t compress this image",
    "Compression stopped before a valid image was created.",
    "Adjust your compression settings or try another image.",
    "workspace-banner",
    true,
  ],
  IMAGE_RESIZE_FAILED: [
    "We couldn’t resize this image",
    "The image could not be resized with the requested dimensions.",
    "Check your width/height values and try again.",
    "workspace-banner",
    true,
  ],
  IMAGE_CROP_FAILED: [
    "We couldn’t crop this image",
    "The selected crop area could not be exported.",
    "Adjust the crop selection and try again.",
    "workspace-banner",
    true,
  ],
  IMAGE_CONVERSION_FAILED: [
    "We couldn’t convert this image",
    "Format conversion stopped before a valid output was created.",
    "Try a different quality setting or check that the source image is intact.",
    "workspace-banner",
    true,
  ],
  INVALID_CROP_AREA: [
    "Check your crop dimensions",
    "The crop area must fit inside the image and be at least 1×1 pixels.",
    "Reset the crop box or reduce the width/height values.",
    "inline-settings",
  ],
};

const aliases: Record<string, ProcessingErrorCode> = {
  INVALID_FILE_TYPE: "UNSUPPORTED_FORMAT",
  UNSAFE_FILE: "UNSAFE_DOCUMENT",
  WORKER_FAILURE: "WORKER_EXECUTION_FAILED",
};

/** UI copy comes from trusted codes and structured details, never exception text. */
export function formatProcessingError(
  inputCode?: string | null,
  details?: ProcessingErrorInfo["details"],
): ProcessingErrorInfo & { placement: Placement } {
  const candidate =
    inputCode && Object.hasOwn(aliases, inputCode)
      ? aliases[inputCode]
      : inputCode;
  const code =
    candidate && Object.hasOwn(copy, candidate)
      ? (candidate as ProcessingErrorCode)
      : "SERVICE_UNAVAILABLE";
  const [
    title,
    message,
    hint,
    placement = "workspace-banner",
    recoverable = false,
  ] = copy[code] ?? unknownError;
  if (
    code === "FILE_TOO_LARGE" &&
    details?.[0]?.label === "File size" &&
    details[1]?.label === "Maximum allowed"
  ) {
    return {
      code,
      title,
      message: `This file is ${details[0].value}. Your device allows ${details[1].value}.`,
      hint: "Try compressing it first.",
      severity: "error",
      placement,
      recoverable,
    };
  }
  return {
    code,
    title,
    message,
    hint,
    severity: code === "PROCESSING_CANCELLED" ? "info" : "error",
    placement,
    recoverable,
    details,
  };
}

export function validateCompressionTarget(
  value: number | undefined,
  unit: string,
  minTargetSizeBytes: number = COMPRESSION_LIMITS.minTargetSizeBytes,
): string | null {
  if (value === undefined || !Number.isFinite(value))
    return "Enter a numeric target size.";
  if (unit !== "KB" && unit !== "MB") return "Choose KB or MB.";
  if (value <= 0) return `Enter a file size greater than 0 ${unit}.`;
  const target = unit === "KB" ? kbToBytes(value) : mbToBytes(value);
  const { maxTargetSizeBytes } = COMPRESSION_LIMITS;
  return target < minTargetSizeBytes || target > maxTargetSizeBytes
    ? `Enter a target between ${formatDecimalBytes(minTargetSizeBytes)} and ${formatDecimalBytes(maxTargetSizeBytes)}.`
    : null;
}

export function publicProcessingWarnings(
  warnings: readonly string[],
): string[] {
  const categories = new Set<string>();
  for (const warning of warnings) {
    if (
      /^(We removed \d+ |Keep the original PDF to verify|We repaired the PDF|This PDF contains an XFA form)/.test(
        warning,
      )
    ) {
      categories.add(warning);
    } else if (/signature/i.test(warning)) {
      categories.add(
        "Editing a signed PDF may invalidate its signature. Keep the original if you need the signed copy.",
      );
    } else if (/interactive forms/i.test(warning)) {
      categories.add(
        "Some form fields may behave differently in the new PDF. Check the form before sharing it.",
      );
    } else if (/unlocked|unencrypted|password protection/i.test(warning)) {
      categories.add(
        "Check whether the new PDF needs password protection before sharing it.",
      );
    } else if (/animated image/i.test(warning)) {
      categories.add(
        "Animated image detected: browser processing exports a static single-frame image.",
      );
    } else if (
      /closest achievable|enlarging an image|transparent areas|already well-optimized/i.test(
        warning,
      )
    ) {
      categories.add(warning);
    } else {
      categories.add(
        "The file is available. Review the result before submitting or sharing it.",
      );
    }
  }
  return [...categories];
}

/**
 * Lightweight client-side page-range validator that mirrors the engine's range rules
 * so users get immediate inline feedback before running a job.
 */
export function validatePageRangeInput(
  input: string,
  totalPages: number,
  options?: { allowEmpty?: boolean },
): string | null {
  if (totalPages <= 0) return null;

  const trimmed = input.trim();
  if (!trimmed) {
    return options?.allowEmpty
      ? null
      : `Enter at least one page (1–${totalPages}).`;
  }

  const parts = trimmed.split(",").map((p) => p.trim());
  for (const part of parts) {
    if (!part) {
      return "Remove extra commas in your page range.";
    }

    const singleMatch = part.match(/^(\d+)$/);
    if (singleMatch) {
      const page = Number(singleMatch[1]);
      if (page < 1 || page > totalPages) {
        return totalPages === 1
          ? `Page ${page} is out of bounds. This PDF only has 1 page.`
          : `Page ${page} is out of bounds (valid pages: 1–${totalPages}).`;
      }
      continue;
    }

    const spanMatch = part.match(/^(\d+)\s*-\s*(\d+)$/);
    if (spanMatch) {
      const start = Number(spanMatch[1]);
      const end = Number(spanMatch[2]);
      if (start < 1 || end < 1 || start > totalPages || end > totalPages) {
        return totalPages === 1
          ? `Range ${start}-${end} is out of bounds. This PDF only has 1 page.`
          : `Range ${start}-${end} is out of bounds (valid pages: 1–${totalPages}).`;
      }
      if (start > end) {
        return `Invalid range ${start}-${end}: start page cannot exceed end page.`;
      }
      continue;
    }

    return "Invalid format. Enter page numbers or ranges like 1-3, 5.";
  }

  return null;
}
