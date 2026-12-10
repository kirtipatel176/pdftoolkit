import type { MetadataRoute } from "next";
import { DOMAIN_CONFIG } from "@pdftoolkit/config";
import { getEnabledCategories, getEnabledTools } from "@pdftoolkit/tool-registry";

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
  const lastModified = new Date("2026-12-10");
  const availableTools = getEnabledTools();
  const enabledCategories = getEnabledCategories();

  return [
    {
      url: `${DOMAIN_CONFIG.canonicalOrigin}/`,
      lastModified,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    ...enabledCategories.map((cat) => ({
      url: `${DOMAIN_CONFIG.canonicalOrigin}${cat.path}/`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...availableTools.map((tool) => ({
      url: `${DOMAIN_CONFIG.canonicalOrigin}/${tool.slug}/`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
    ...STATIC_INFO_ROUTES.map((route) => ({
      url: `${DOMAIN_CONFIG.canonicalOrigin}${route}/`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];
}
