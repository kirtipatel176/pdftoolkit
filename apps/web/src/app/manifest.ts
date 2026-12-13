import type { MetadataRoute } from "next";
import { DOMAIN_CONFIG } from "@pdftoolkit/config";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${DOMAIN_CONFIG.brandName} — ${DOMAIN_CONFIG.tagline}`,
    short_name: DOMAIN_CONFIG.brandName,
    description:
      "Free, fast, browser-first online PDF tools to merge, split, compress, convert, rotate, organize, and protect PDFs.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAFAFA",
    theme_color: "#D92D20",
    icons: [
      {
        src: "/icon-48x48.png",
        sizes: "48x48",
        type: "image/png",
      },
      {
        src: "/icon-96x96.png",
        sizes: "96x96",
        type: "image/png",
      },
      {
        src: "/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
