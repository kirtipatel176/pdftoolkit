import type { MetadataRoute } from "next";
import { DOMAIN_CONFIG } from "@pdftoolkit/config";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/workspace/", "/download/"],
      },
    ],
    sitemap: `${DOMAIN_CONFIG.canonicalOrigin}/sitemap.xml`,
    host: DOMAIN_CONFIG.canonicalOrigin,
  };
}
