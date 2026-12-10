import type { MetadataRoute } from "next";
import { DOMAIN_CONFIG } from "@pdftoolkit/config";
import { getEnabledCategories } from "@pdftoolkit/tool-registry";
import {
  LAST_MEANINGFUL_SEO_UPDATE,
  getIndexableToolSeoEntries,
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
  const enabledCategories = getEnabledCategories();

  return [
    {
      url: `${DOMAIN_CONFIG.canonicalOrigin}/`,
      lastModified: defaultLastModified,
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
    ...STATIC_INFO_ROUTES.map((route) => ({
      url: `${DOMAIN_CONFIG.canonicalOrigin}${route}/`,
      lastModified: defaultLastModified,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];
}
