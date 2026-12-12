import { describe, it, expect } from "vitest";
import {
  formatProcessingError,
  publicProcessingWarnings,
  validateCompressionTarget,
  validatePageRangeInput,
} from "../../apps/web/src/lib/processing/error-messages";
import { COMPRESSION_LIMITS } from "@pdftoolkit/config";

describe("formatProcessingError", () => {
  it("maps a page range code to safe, actionable inline copy", () => {
    const err = formatProcessingError(
      "INVALID_PAGE_RANGE",
      [{ label: "Pages in this PDF", value: "1" }]
    );

    expect(err.code).toBe("INVALID_PAGE_RANGE");
    expect(err.title).toBe("Check your page range");
    expect(err.message).toContain("outside the PDF");
    expect(err.details).toEqual([{ label: "Pages in this PDF", value: "1" }]);
    expect(err.placement).toBe("inline-settings");
    expect(err.recoverable).toBe(false);
    expect(err.hint).toBeTruthy();
  });

  it("places file errors beside the selected file without echoing raw exception text", () => {
    const err = formatProcessingError("CORRUPTED_PDF");

    expect(err.title).toBe("We couldn’t read this PDF");
    expect(err.placement).toBe("file");
    expect(err.recoverable).toBe(false);
  });

  it("maps known engine errors and does not expose exception messages", () => {
    const err = formatProcessingError("ZIP_GENERATION_FAILED", [{ label: "File count", value: "2" }]);

    expect(err.title).toBe("We couldn’t create a ZIP");
    expect(err.placement).toBe("workspace-banner");
    expect(err.details?.[0]?.value).toBe("2");
  });

  it("uses safe fallback copy for unknown codes", () => {
    const err = formatProcessingError("PRIVATE_PATH_OR_EXCEPTION");

    expect(err.title).toBe("We couldn’t complete this task");
    expect(err.message).not.toContain("PRIVATE_PATH");
    expect(err.hint).toBeTruthy();
  });
});

describe("validatePageRangeInput", () => {
  it("returns null for valid single pages and ranges within totalPages", () => {
    expect(validatePageRangeInput("1", 1)).toBeNull();
    expect(validatePageRangeInput("1-3, 5", 6)).toBeNull();
    expect(validatePageRangeInput("", 5, { allowEmpty: true })).toBeNull();
  });

  it("returns clear inline error messages for out-of-bounds or malformed ranges", () => {
    expect(validatePageRangeInput("1-2", 1)).toContain("only has 1 page");
    expect(validatePageRangeInput("4-2", 5)).toContain("start page cannot exceed end page");
    expect(validatePageRangeInput("", 3)).toContain("Enter at least one page");
    expect(validatePageRangeInput("abc", 3)).toContain("Invalid format");
  });
});

describe("validateCompressionTarget", () => {
  it("accepts targets within the engine limits in KB or MB", () => {
    expect(validateCompressionTarget(100, "KB")).toBeNull();
    expect(validateCompressionTarget(1, "MB")).toBeNull();
  });

  it("rejects non-numeric, unsupported units and targets outside engine limits", () => {
    expect(validateCompressionTarget(undefined, "KB")).toContain("numeric");
    expect(validateCompressionTarget(1, "GB")).toContain("KB or MB");
    expect(validateCompressionTarget(1, "KB")).toContain("between");
    expect(validateCompressionTarget(COMPRESSION_LIMITS.maxTargetSizeBytes / 1_000 + 1, "KB")).toContain("between");
  });
});

describe("publicProcessingWarnings", () => {
  it("returns safe, deduplicated user-facing warnings", () => {
    const warnings = publicProcessingWarnings([
      "Digital signature may be invalidated",
      "Digital signature may be invalidated",
      "Internal engine warning at /private/path/file.pdf",
    ]);
    expect(warnings).toHaveLength(2);
    expect(warnings.join(" ")).not.toContain("/private/path");
  });
});
