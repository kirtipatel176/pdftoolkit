import { describe, it, expect } from "vitest";
import {
  COMPRESSION_PRESETS,
  TOOL_REGISTRY,
  getCompressionPresetsByType,
  getPopularTools,
  getToolById,
  getToolsByCategory,
  searchTools,
} from "@pdftoolkit/tool-registry";

describe("TOOL_REGISTRY", () => {
  it("contains exactly 32 core tools (14 PDF, 12 Image, 6 Application)", () => {
    expect(TOOL_REGISTRY).toHaveLength(32);
    expect(getToolsByCategory("pdf")).toHaveLength(14);
    expect(getToolsByCategory("image")).toHaveLength(12);
    expect(getToolsByCategory("application")).toHaveLength(6);
  });

  it("has unique IDs and slugs for every tool", () => {
    const ids = new Set(TOOL_REGISTRY.map((t) => t.id));
    const slugs = new Set(TOOL_REGISTRY.map((t) => t.slug));
    expect(ids.size).toBe(32);
    expect(slugs.size).toBe(32);
  });

  it("marks all 14 PDF tools as available and the remaining 18 Image/Application tools as planned", () => {
    const available = TOOL_REGISTRY.filter((t) => t.status === "available");
    const planned = TOOL_REGISTRY.filter((t) => t.status === "planned");
    expect(available).toHaveLength(14);
    expect(planned).toHaveLength(18);
  });

  it("supports search and category filtering", () => {
    expect(searchTools("heic").map((t) => t.id)).toEqual(["heic-to-jpg"]);
    expect(searchTools("compress", "pdf").length).toBeGreaterThanOrEqual(1);
    expect(getPopularTools().length).toBeGreaterThan(0);
    expect(getToolById("merge-pdf")?.name).toBe("Merge PDF");
  });
});

describe("COMPRESSION_PRESETS", () => {
  it("contains 16 presets (8 PDF and 8 Image)", () => {
    expect(COMPRESSION_PRESETS).toHaveLength(16);
    expect(getCompressionPresetsByType("pdf")).toHaveLength(8);
    expect(getCompressionPresetsByType("image")).toHaveLength(8);
  });
});
