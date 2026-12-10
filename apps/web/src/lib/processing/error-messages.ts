import type { ProcessingErrorCode, ProcessingErrorInfo } from "@pdftoolkit/types";

export type ErrorPlacement = "inline-settings" | "workspace-banner";

export interface FormattedProcessingError extends ProcessingErrorInfo {
  placement: ErrorPlacement;
  hint?: string;
}

interface ErrorMetadata {
  title: string;
  defaultMessage: string;
  hint?: string;
  recoverable: boolean;
  placement: ErrorPlacement;
}

const ERROR_METADATA: Partial<Record<ProcessingErrorCode, ErrorMetadata>> = {
  INVALID_PAGE_RANGE: {
    title: "Invalid Page Range",
    defaultMessage: "The entered page range is outside the document's page count.",
    hint: "Use single pages or ranges within the document (for example: 1 or 1-3, 5).",
    recoverable: true,
    placement: "inline-settings",
  },
  INVALID_PAGE_SELECTION: {
    title: "No Pages Selected",
    defaultMessage: "Select at least one page before running this tool.",
    hint: "Click page thumbnails on the left to select the pages you want to include.",
    recoverable: true,
    placement: "inline-settings",
  },
  EMPTY_OUTPUT_DOCUMENT: {
    title: "Nothing Left to Export",
    defaultMessage: "Your current selection would remove every page from the PDF.",
    hint: "Leave at least one page unselected so the output PDF is not empty.",
    recoverable: true,
    placement: "inline-settings",
  },
  PASSWORD_MISMATCH: {
    title: "Passwords Do Not Match",
    defaultMessage: "The confirmation password must match the new password.",
    recoverable: true,
    placement: "inline-settings",
  },
  PASSWORD_LENGTH_EXCEEDED: {
    title: "Invalid Password Length",
    defaultMessage: "Password does not meet the required length.",
    recoverable: true,
    placement: "inline-settings",
  },
  TARGET_SIZE_UNREACHABLE: {
    title: "Target File Size Unreachable",
    defaultMessage: "This PDF cannot be compressed further without losing structure.",
    hint: "Try a slightly larger target size or switch to Strong compression.",
    recoverable: true,
    placement: "inline-settings",
  },
  PDF_PASSWORD_REQUIRED: {
    title: "Password Required",
    defaultMessage: "This PDF is password-protected. Enter the password to continue.",
    recoverable: true,
    placement: "workspace-banner",
  },
  INVALID_PDF_PASSWORD: {
    title: "Incorrect Password",
    defaultMessage: "The password you entered did not unlock this PDF.",
    recoverable: true,
    placement: "workspace-banner",
  },
  INCORRECT_PASSWORD: {
    title: "Incorrect Password",
    defaultMessage: "The password you entered did not unlock this PDF.",
    recoverable: true,
    placement: "workspace-banner",
  },
  FILE_TOO_LARGE: {
    title: "File Exceeds Size Limit",
    defaultMessage: "One or more selected files exceed the maximum allowed size.",
    recoverable: true,
    placement: "workspace-banner",
  },
  FILE_COUNT_EXCEEDED: {
    title: "Too Many Files Selected",
    defaultMessage: "You have exceeded the maximum number of files allowed per job.",
    recoverable: true,
    placement: "workspace-banner",
  },
  PAGE_LIMIT_EXCEEDED: {
    title: "Page Limit Exceeded",
    defaultMessage: "This document has more pages than the browser limit supports.",
    recoverable: false,
    placement: "workspace-banner",
  },
  CORRUPTED_PDF: {
    title: "Corrupted or Unreadable PDF",
    defaultMessage: "We could not read this PDF structure. Try another file or re-export it.",
    recoverable: false,
    placement: "workspace-banner",
  },
  MALFORMED_PDF: {
    title: "Malformed PDF Document",
    defaultMessage: "This file appears damaged or does not follow the PDF specification.",
    recoverable: false,
    placement: "workspace-banner",
  },
  UNSUPPORTED_ENCRYPTION: {
    title: "Unsupported Encryption",
    defaultMessage: "This PDF uses an encryption method that cannot be processed in the browser.",
    recoverable: false,
    placement: "workspace-banner",
  },
  UNSUPPORTED_ACTIVE_CONTENT: {
    title: "Blocked Unsafe Content",
    defaultMessage: "This document contains active scripts or embedded content that was blocked for safety.",
    recoverable: false,
    placement: "workspace-banner",
  },
  PROCESSING_CANCELLED: {
    title: "Processing Cancelled",
    defaultMessage: "Your operation was stopped. Adjust your settings or run it again whenever you're ready.",
    recoverable: true,
    placement: "workspace-banner",
  },
  PROCESSING_TIMEOUT: {
    title: "Processing Timed Out",
    defaultMessage: "The operation took too long to complete on this device.",
    hint: "Try processing fewer pages or closing other heavy browser tabs.",
    recoverable: true,
    placement: "workspace-banner",
  },
  SERVICE_UNAVAILABLE: {
    title: "Processing Failed",
    defaultMessage: "Unable to complete processing for this document.",
    recoverable: true,
    placement: "workspace-banner",
  },
};

function humanizeErrorCode(code: string): string {
  return code
    .toLowerCase()
    .split("_")
    .filter(Boolean)
    .map((word) =>
      word === "pdf" || word === "zip" || word === "wasm"
        ? word.toUpperCase()
        : word.charAt(0).toUpperCase() + word.slice(1)
    )
    .join(" ");
}

/**
 * Converts a raw ProcessingErrorCode and engine message into user-facing copy
 * and determines whether it belongs inline in the settings panel or in the top status area.
 */
export function formatProcessingError(
  code?: ProcessingErrorCode | string | null,
  rawMessage?: string | null
): FormattedProcessingError {
  const normalizedCode = (code ?? "SERVICE_UNAVAILABLE") as ProcessingErrorCode;
  const meta = ERROR_METADATA[normalizedCode];

  return {
    code: normalizedCode,
    title: meta?.title ?? (code ? humanizeErrorCode(code) : "Processing Failed"),
    message: rawMessage?.trim() || meta?.defaultMessage || "Unable to process document.",
    hint: meta?.hint,
    recoverable: meta?.recoverable ?? true,
    placement: meta?.placement ?? "workspace-banner",
  };
}

/**
 * Lightweight client-side page-range validator that mirrors the engine's range rules
 * so users get immediate inline feedback before running a job.
 */
export function validatePageRangeInput(
  input: string,
  totalPages: number,
  options?: { allowEmpty?: boolean }
): string | null {
  if (totalPages <= 0) return null;

  const trimmed = input.trim();
  if (!trimmed) {
    return options?.allowEmpty ? null : `Enter at least one page (1–${totalPages}).`;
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

    return `Invalid format "${part}". Use numbers or ranges like 1-3, 5.`;
  }

  return null;
}

