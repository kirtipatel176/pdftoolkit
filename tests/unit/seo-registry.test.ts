import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import {
  HOMEPAGE_SEO,
  IMAGE_TOOLS_HUB_SEO,
  TOOL_SEO_REGISTRY,
  buildBreadcrumbJsonLd,
  buildOrganizationJsonLd,
  buildSoftwareAppJsonLd,
  buildWebsiteJsonLd,
  getIndexableToolSeoEntries,
  getToolSeoEntry,
  getVerifiedToolSeoContent,
} from "@pdftoolkit/seo";
import { TOOL_REGISTRY, getEnabledTools } from "@pdftoolkit/tool-registry";

describe("Centralized SEO Registry & JSON-LD", () => {
  it("configures Homepage and Image Tools Hub SEO metadata", () => {
    expect(HOMEPAGE_SEO.title).toBe(
      "Free Online PDF Tools – Merge, Split & Convert PDF | PDFToolkit"
    );
    expect(HOMEPAGE_SEO.h1).toBe("Free Online PDF Tools for Everyone");
    expect(HOMEPAGE_SEO.description).toBe(
      "Free online PDF tools to merge, split, compress, convert, rotate and organize PDF files. Use PDFToolkit on mobile, tablet and desktop."
    );
    expect(HOMEPAGE_SEO.canonicalUrl).toBe("https://pdftoolkit.in/");
    expect(IMAGE_TOOLS_HUB_SEO.h1).toBe("Free Online Image Tools");
    expect(IMAGE_TOOLS_HUB_SEO.canonicalUrl).toBe(
      "https://pdftoolkit.in/image-tools/"
    );
  });

  it("marks only the 23 verified tools (14 PDF + 9 P0 Image) as indexable with complete SEO fields", () => {
    expect(TOOL_SEO_REGISTRY).toHaveLength(TOOL_REGISTRY.length);
    const indexable = getIndexableToolSeoEntries();
    expect(indexable).toHaveLength(23);

    const publicDir = path.resolve(process.cwd(), "apps/web/public");
    const canonicalSet = new Set<string>();
    const titleSet = new Set<string>();
    const h1Set = new Set<string>();

    for (const entry of indexable) {
      expect(entry.canonicalUrl).toBe(`https://pdftoolkit.in/${entry.slug}/`);
      expect(entry.seoTitle.length).toBeGreaterThan(20);
      expect(entry.metaDescription.length).toBeGreaterThan(50);
      expect(entry.h1.length).toBeGreaterThan(8);
      expect(entry.primaryKeyword.length).toBeGreaterThan(2);
      expect(entry.secondaryKeywords.length).toBeGreaterThan(0);
      expect(entry.longTailKeywords.length).toBeGreaterThan(0);
      expect(entry.faqs.length).toBeGreaterThan(0);
      expect(entry.relatedTools.length).toBeGreaterThan(0);
      expect(entry.verificationStatus).toBe("verified");
      expect(entry.implementationStatus).toBe("available");

      canonicalSet.add(entry.canonicalUrl);
      titleSet.add(entry.seoTitle);
      h1Set.add(entry.h1);

      const ogFile = path.join(publicDir, entry.ogImage.replace(/^\//, ""));
      expect(fs.existsSync(ogFile), `Missing OG image ${ogFile}`).toBe(true);

      const content = getVerifiedToolSeoContent(entry.toolId);
      expect(content).toBeDefined();
      expect(content?.steps.length).toBeGreaterThanOrEqual(3);
      expect(content?.settingsInfo.length).toBeGreaterThanOrEqual(1);
      expect(content?.useCases.length).toBeGreaterThanOrEqual(1);
      expect(content?.outputQualityInfo.length).toBeGreaterThan(10);
      expect(content?.securityPrivacyInfo.length).toBeGreaterThan(10);
    }

    expect(canonicalSet.size).toBe(23);
    expect(titleSet.size).toBe(23);
    expect(h1Set.size).toBe(23);
  });

  it("builds valid JSON-LD without fabricated ratings or reviews", () => {
    const website = buildWebsiteJsonLd();
    const org = buildOrganizationJsonLd();
    const breadcrumb = buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Image Tools", path: "/image-tools" },
      { name: "Compress Image", path: "/compress-image" },
    ]);

    expect(website["@type"]).toBe("WebSite");
    expect(org["@type"]).toBe("Organization");

    const items = breadcrumb.itemListElement as Array<{ item: string }>;
    expect(items[0]?.item).toBe("https://pdftoolkit.in/");
    expect(items[1]?.item).toBe("https://pdftoolkit.in/image-tools/");
    expect(items[2]?.item).toBe("https://pdftoolkit.in/compress-image/");

    for (const tool of getEnabledTools()) {
      const appLd = buildSoftwareAppJsonLd(tool);
      expect(appLd["@type"]).toBe("WebApplication");
      expect(appLd).not.toHaveProperty("aggregateRating");
      expect(appLd).not.toHaveProperty("review");
      expect(getToolSeoEntry(tool.id)?.canonicalUrl).toBe(appLd.url);
    }
  });
});
