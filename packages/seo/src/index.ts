import { DOMAIN_CONFIG } from "@pdftoolkit/config";
import type { ToolDefinition } from "@pdftoolkit/types";
import {
  LAST_MEANINGFUL_SEO_UPDATE,
  TOOL_SEO_REGISTRY,
  VERIFIED_TOOL_SEO_CONTENT,
  getIndexableToolSeoEntries,
  getToolSeoEntry,
  getVerifiedToolSeoContent,
  type VerifiedToolSeoContent,
} from "./registry";
import {
  SEO_GUIDE_STRUCTURE,
  getPublishedGuides,
  type SeoGuideOutline,
} from "./guides";

export {
  LAST_MEANINGFUL_SEO_UPDATE,
  TOOL_SEO_REGISTRY,
  VERIFIED_TOOL_SEO_CONTENT,
  getIndexableToolSeoEntries,
  getToolSeoEntry,
  getVerifiedToolSeoContent,
  SEO_GUIDE_STRUCTURE,
  getPublishedGuides,
};
export type { VerifiedToolSeoContent, SeoGuideOutline };

export const HOMEPAGE_SEO = {
  title: "Free Online PDF Tools & PDF Converter | PDFToolkit",
  h1: "Free Online PDF Tools & Converters",
  description:
    "Merge, split, compress, convert and organize PDF files online for free with PDFToolkit. Easy-to-use PDF tools with no registration required.",
  canonicalUrl: `${DOMAIN_CONFIG.canonicalOrigin}/`,
  siteName: DOMAIN_CONFIG.brandName,
  ogImage: "/og-image.png",
  primaryKeywords: [
    "Free PDF tools",
    "Free PDF converter",
    "Online PDF tools",
    "PDF toolkit",
    "PDF file converter",
    "Free PDF compressor",
  ],
  secondaryKeywords: [
    "PDF tools without registration",
    "PDF tools without watermark",
    "Browser-based PDF tools",
    "Convert PDF online free",
    "Merge and split PDF",
    "Reduce PDF file size",
    "PDF document tools",
  ],
} as const;

function normalizeCanonicalPath(path: string): string {
  if (!path || path === "/") return "/";
  return path.endsWith("/") ? path : `${path}/`;
}

export function buildWebsiteJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: DOMAIN_CONFIG.brandName,
    alternateName: ["pdftoolkit", "PDFToolkit.in"],
    url: HOMEPAGE_SEO.canonicalUrl,
    description: HOMEPAGE_SEO.description,
    inLanguage: "en",
    potentialAction: {
      "@type": "SearchAction",
      target: `${DOMAIN_CONFIG.canonicalOrigin}/?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildOrganizationJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: DOMAIN_CONFIG.brandName,
    alternateName: "pdftoolkit",
    url: HOMEPAGE_SEO.canonicalUrl,
    logo: {
      "@type": "ImageObject",
      url: `${DOMAIN_CONFIG.canonicalOrigin}/icon-512x512.png`,
      width: 512,
      height: 512,
    },
    email: DOMAIN_CONFIG.supportEmail,
  };
}

export function buildFaqJsonLd(
  items: readonly { question: string; answer: string }[]
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function buildBreadcrumbJsonLd(
  items: readonly { name: string; path: string }[]
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${DOMAIN_CONFIG.canonicalOrigin}${normalizeCanonicalPath(item.path)}`,
    })),
  };
}

export function buildSoftwareAppJsonLd(
  tool: ToolDefinition
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: `${tool.name} — ${DOMAIN_CONFIG.brandName}`,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript and WebAssembly",
    url: `${DOMAIN_CONFIG.canonicalOrigin}/${tool.slug}/`,
    description: tool.seoDescription,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };
}
