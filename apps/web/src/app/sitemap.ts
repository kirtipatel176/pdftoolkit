import type { MetadataRoute } from "next";
import { DOMAIN_CONFIG } from "@pdftoolkit/config";
import { CATEGORY_PAGES, TOOL_REGISTRY } from "@pdftoolkit/tool-registry";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-12-10");
  const availableTools = TOOL_REGISTRY.filter((t) => t.status === "available");

  // Index live public pages: homepage, 7 category pages, and available tools.
  // Unfinished tools and private workspaces remain excluded.
  return [
    {
      url: `${DOMAIN_CONFIG.canonicalOrigin}/`,
      lastModified,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    ...CATEGORY_PAGES.map((cat) => ({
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
  ];
}
