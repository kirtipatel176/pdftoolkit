import type { MetadataRoute } from "next";
import { DOMAIN_CONFIG } from "@pdftoolkit/config";
import { getEnabledCategories } from "@pdftoolkit/tool-registry";
import {
  PRESET_PAGES,
  IMAGE_TARGET_PAGES,
  LAST_MEANINGFUL_SEO_UPDATE,
  getIndexableToolSeoEntries,
  getPublishedGuides,
} from "@pdftoolkit/seo";

export const dynamic = "force-static";

const STATIC_INFO_ROUTES = [
  "/about",
  "/contact",
  "/privacy-policy",
  "/terms",
  "/cookie-policy",
  "/security",
  "/faq",
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const defaultLastModified = new Date(LAST_MEANINGFUL_SEO_UPDATE);
  const indexableTools = getIndexableToolSeoEntries();
  const indexableToolIds = new Set(indexableTools.map((t) => t.toolId));
  const enabledCategories = getEnabledCategories().filter(
    (cat) =>
      cat.slug !== "image-tools" || indexableToolIds.has("compress-image"),
  );
  const publishedGuides = getPublishedGuides();

  return [
    {
      url: `${DOMAIN_CONFIG.canonicalOrigin}/`,
      lastModified: new Date("2026-12-21"),
      changeFrequency: "weekly",
      priority: 1.0,
    },
    ...enabledCategories.map((cat) => ({
      url: `${DOMAIN_CONFIG.canonicalOrigin}${cat.path}/`,
      lastModified: defaultLastModified,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...indexableTools.map((tool) => ({
      url: tool.canonicalUrl,
      lastModified: new Date(tool.lastModified),
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
    ...IMAGE_TARGET_PAGES.filter(
      (p) => p.toolId === "resize-image" && indexableToolIds.has(p.toolId),
    ).map((p) => ({
      url: `${DOMAIN_CONFIG.canonicalOrigin}/${p.slug}/`,
      lastModified: new Date("2026-12-21"),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...PRESET_PAGES.filter((p) => p.indexable).map((preset) => ({
      url: preset.canonicalUrl,
      lastModified: new Date(preset.lastModified),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    {
      url: `${DOMAIN_CONFIG.canonicalOrigin}/guides/`,
      lastModified: new Date("2026-12-16"),
      changeFrequency: "weekly",
      priority: 0.7,
    },
    ...publishedGuides.map((guide) => ({
      url: `${DOMAIN_CONFIG.canonicalOrigin}/guides/${guide.slug}/`,
      lastModified: new Date(guide.modifiedDate),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...STATIC_INFO_ROUTES.map((route) => ({
      url: `${DOMAIN_CONFIG.canonicalOrigin}${route}/`,
      lastModified:
        route === "/privacy-policy"
          ? new Date("2026-12-16")
          : defaultLastModified,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];
}
