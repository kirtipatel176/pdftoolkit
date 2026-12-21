import { describe, it, expect } from "vitest";
import { RELEASE_CONFIG } from "@pdftoolkit/config";
import {
  COMPRESSION_PRESETS,
  TOOL_REGISTRY,
  getCompressionPresetsByType,
  getEnabledCategories,
  getEnabledToolById,
  getEnabledTools,
  getPopularTools,
  getToolById,
  getToolsByCategory,
  searchTools,
} from "@pdftoolkit/tool-registry";

const EXPECTED_P0_IMAGE_IDS = [
  "compress-image",
  "resize-image",
  "crop-image",
  "jpg-to-png",
  "png-to-jpg",
  "webp-to-jpg",
  "webp-to-png",
  "jpg-to-webp",
  "png-to-webp",
] as const;

describe("TOOL_REGISTRY & Phase 6 PDF + P0 Image Release Gating", () => {
  it("enables the original tools and all Phase 7 releases", () => {
    expect(RELEASE_CONFIG.ENABLE_PDF_TOOLS).toBe(true);
    expect(RELEASE_CONFIG.ENABLE_IMAGE_TOOLS).toBe(true);
    expect(RELEASE_CONFIG.ENABLE_APPLICATION_TOOLS).toBe(false);

    expect(TOOL_REGISTRY.filter((t) => t.category === "pdf")).toHaveLength(19);
    expect(
      TOOL_REGISTRY.filter((t) => t.category === "application"),
    ).toHaveLength(4);

    const enabled = getEnabledTools();
    expect(enabled).toHaveLength(40);
    expect(getToolsByCategory("pdf")).toHaveLength(19);
    expect(getToolsByCategory("image")).toHaveLength(21);
    expect(getToolsByCategory("application")).toHaveLength(0);

    for (const id of EXPECTED_P0_IMAGE_IDS) {
      expect(getEnabledToolById(id)).toBeDefined();
    }
    expect(getEnabledToolById("heic-to-jpg")).toBeUndefined();
    expect(getEnabledToolById("remove-background")).toBeUndefined();
    expect(getEnabledToolById("image-to-text")).toBeUndefined();
  });

  it("has unique IDs, slugs, and verified enabled related tools for all enabled tools", () => {
    const ids = new Set(TOOL_REGISTRY.map((t) => t.id));
    const slugs = new Set(TOOL_REGISTRY.map((t) => t.slug));
    expect(ids.size).toBe(TOOL_REGISTRY.length);
    expect(slugs.size).toBe(TOOL_REGISTRY.length);

    for (const tool of getEnabledTools()) {
      expect(tool.verificationStatus).toBe("verified");
      expect(tool.publicRoute).toBe(`/${tool.slug}`);
      expect(tool.workspaceRoute).toBe(`/workspace/${tool.slug}`);
      for (const relId of tool.relatedTools) {
        expect(getEnabledToolById(relId)).toBeDefined();
      }
    }
  });

  it("excludes planned P1/P2 and application tools from public search and categories", () => {
    expect(searchTools("heic")).toHaveLength(0);
    expect(
      searchTools("signature").some((t) => t.id === "signature-resizer"),
    ).toBe(true);
    expect(searchTools("remove background")).toHaveLength(0);
    expect(
      searchTools("compress image", "image").length,
    ).toBeGreaterThanOrEqual(1);
    expect(
      searchTools("compress pdf to 200 kb", "pdf").length,
    ).toBeGreaterThanOrEqual(1);
    expect(getPopularTools().some((t) => t.category === "pdf")).toBe(true);
    expect(getPopularTools().some((t) => t.category === "image")).toBe(true);
    expect(getToolById("merge-pdf")?.name).toBe("Merge PDF");
    expect(getEnabledCategories().some((c) => c.slug === "image-tools")).toBe(
      true,
    );
    expect(
      getEnabledCategories().some((c) => c.slug === "application-tools"),
    ).toBe(false);
  });
});

describe("COMPRESSION_PRESETS", () => {
  it("enables PDF and P0 image target-size presets", () => {
    expect(getCompressionPresetsByType("pdf")).toHaveLength(8);
    expect(getCompressionPresetsByType("image")).toHaveLength(11);
    expect(
      COMPRESSION_PRESETS.filter((p) => p.targetType === "image"),
    ).toHaveLength(11);
  });
});
