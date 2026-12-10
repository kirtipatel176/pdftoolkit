import { describe, it, expect } from "vitest";
import {
  formatProcessingError,
  validatePageRangeInput,
} from "../../apps/web/src/lib/processing/error-messages";

describe("formatProcessingError", () => {
  it("formats INVALID_PAGE_RANGE as a human-readable inline settings error", () => {
    const err = formatProcessingError(
      "INVALID_PAGE_RANGE",
      "Range 1-2 is out of bounds (1-1)."
    );

    expect(err.code).toBe("INVALID_PAGE_RANGE");
    expect(err.title).toBe("Invalid Page Range");
    expect(err.message).toBe("Range 1-2 is out of bounds (1-1).");
    expect(err.placement).toBe("inline-settings");
    expect(err.recoverable).toBe(true);
    expect(err.hint).toBeTruthy();
  });

  it("places engine/file errors in the workspace banner with readable titles", () => {
    const err = formatProcessingError("CORRUPTED_PDF");

    expect(err.title).toBe("Corrupted or Unreadable PDF");
    expect(err.placement).toBe("workspace-banner");
    expect(err.recoverable).toBe(false);
  });

  it("humanizes unknown error codes instead of exposing SCREAMING_SNAKE_CASE", () => {
    const err = formatProcessingError("ZIP_GENERATION_FAILED");

    expect(err.title).toBe("ZIP Generation Failed");
    expect(err.placement).toBe("workspace-banner");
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
