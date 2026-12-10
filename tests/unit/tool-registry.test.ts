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

describe("TOOL_REGISTRY & Phase 5 PDF-Only Release Gating", () => {
  it("preserves all 32 tool definitions in source while enabling only the 14 PDF tools", () => {
    expect(RELEASE_CONFIG.RELEASE_SCOPE).toBe("pdf-only");
    expect(RELEASE_CONFIG.ENABLE_PDF_TOOLS).toBe(true);
    expect(RELEASE_CONFIG.ENABLE_IMAGE_TOOLS).toBe(false);
    expect(RELEASE_CONFIG.ENABLE_APPLICATION_TOOLS).toBe(false);

    expect(TOOL_REGISTRY).toHaveLength(32);
    expect(TOOL_REGISTRY.filter((t) => t.category === "pdf")).toHaveLength(14);
    expect(TOOL_REGISTRY.filter((t) => t.category === "image")).toHaveLength(12);
    expect(TOOL_REGISTRY.filter((t) => t.category === "application")).toHaveLength(6);

    expect(getEnabledTools()).toHaveLength(14);
    expect(getToolsByCategory("pdf")).toHaveLength(14);
    expect(getToolsByCategory("image")).toHaveLength(0);
    expect(getToolsByCategory("application")).toHaveLength(0);
  });

  it("has unique IDs, slugs, and PDF-only related tools for all enabled PDF tools", () => {
    const ids = new Set(TOOL_REGISTRY.map((t) => t.id));
    const slugs = new Set(TOOL_REGISTRY.map((t) => t.slug));
    expect(ids.size).toBe(32);
    expect(slugs.size).toBe(32);

    for (const tool of getEnabledTools()) {
      expect(tool.verificationStatus).toBe("verified");
      for (const relId of tool.relatedTools) {
        expect(getEnabledToolById(relId)).toBeDefined();
      }
    }
  });

  it("excludes disabled image/application tools from public search and categories", () => {
    expect(searchTools("heic")).toHaveLength(0);
    expect(searchTools("signature")).toHaveLength(0);
    expect(searchTools("compress pdf to 200 kb", "pdf").length).toBeGreaterThanOrEqual(1);
    expect(getPopularTools().every((t) => t.category === "pdf")).toBe(true);
    expect(getToolById("merge-pdf")?.name).toBe("Merge PDF");
    expect(getEnabledToolById("compress-image")).toBeUndefined();
    expect(getEnabledCategories().every((c) => c.enabled)).toBe(true);
    expect(getEnabledCategories().some((c) => c.slug === "image-tools")).toBe(false);
    expect(getEnabledCategories().some((c) => c.slug === "application-tools")).toBe(false);
  });
});

describe("COMPRESSION_PRESETS", () => {
  it("preserves all 16 presets while gating image presets behind ENABLE_IMAGE_TOOLS", () => {
    expect(COMPRESSION_PRESETS).toHaveLength(16);
    expect(getCompressionPresetsByType("pdf")).toHaveLength(8);
    expect(getCompressionPresetsByType("image")).toHaveLength(0);
  });
});
