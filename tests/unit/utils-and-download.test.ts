import { describe, expect, it } from "vitest";
import { formatDecimalBytes, sanitizeOutputFilename } from "@pdftoolkit/utils";
import { DownloadManager } from "@pdftoolkit/download-manager";

describe("@pdftoolkit/utils", () => {
  it("formats decimal bytes consistently", () => {
    expect(formatDecimalBytes(0)).toBe("0 B");
    expect(formatDecimalBytes(500)).toBe("500 B");
    expect(formatDecimalBytes(1500)).toBe("1.50 KB");
    expect(formatDecimalBytes(20_000_000)).toBe("20.0 MB");
  });

  it("sanitizes output filenames and enforces extension", () => {
    expect(sanitizeOutputFilename("  My Report: Final?.pdf ", "pdf")).toBe("My-Report-Final-.pdf");
    expect(sanitizeOutputFilename("merged_output", "pdf")).toBe("merged_output.pdf");
    expect(sanitizeOutputFilename("   ", "zip")).toBe("document.zip");
  });
});

describe("@pdftoolkit/download-manager", () => {
  it("re-exports DownloadManager", () => {
    expect(typeof DownloadManager).toBe("function");
  });
});
