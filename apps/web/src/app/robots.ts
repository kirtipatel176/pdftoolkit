import type { MetadataRoute } from "next";
import { DOMAIN_CONFIG } from "@pdftoolkit/config";

export const dynamic = "force-static";

const excludedPaths = ["/api/", "/workspace/", "/download/"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: excludedPaths,
      },
      {
        userAgent: [
          "Claude-SearchBot",
          "Claude-User",
          "OAI-SearchBot",
          "ChatGPT-User",
          "Google-Agent",
        ],
        allow: "/",
        disallow: excludedPaths,
      },
      {
        userAgent: ["ClaudeBot", "GPTBot", "Google-Extended"],
        disallow: "/",
      },
    ],
    sitemap: `${DOMAIN_CONFIG.canonicalOrigin}/sitemap.xml`,
    host: DOMAIN_CONFIG.canonicalOrigin,
  };
}
