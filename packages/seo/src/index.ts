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
  getGuideBySlug,
  getPublishedGuides,
  type GuideSection,
  type SeoGuideOutline,
} from "./guides";
import {
  COMPRESSION_TARGET_PAGES,
  getCompressionTargetPage,
  type CompressionTargetPageSpec,
} from "./compression-pages";
export { IMAGE_TARGET_PAGES } from "./image-target-pages";
import {
  PLANNED_PDF_TOOL_ROADMAP,
  type PlannedPdfToolSeoSpec,
} from "./roadmap";

export {
  LAST_MEANINGFUL_SEO_UPDATE,
  TOOL_SEO_REGISTRY,
  VERIFIED_TOOL_SEO_CONTENT,
  getIndexableToolSeoEntries,
  getToolSeoEntry,
  getVerifiedToolSeoContent,
  SEO_GUIDE_STRUCTURE,
  getPublishedGuides,
  getGuideBySlug,
  COMPRESSION_TARGET_PAGES,
  getCompressionTargetPage,
  PLANNED_PDF_TOOL_ROADMAP,
};
export type {
  VerifiedToolSeoContent,
  SeoGuideOutline,
  GuideSection,
  CompressionTargetPageSpec,
  PlannedPdfToolSeoSpec,
};

export const HOMEPAGE_SEO = {
  title: "PDFToolkit: Free Online PDF Tools, No File Upload",
  h1: "Free Online PDF and Image Tools",
  description:
    "Merge, split, compress and convert PDFs and images for free in your browser. No file uploads, sign-up or watermarks. Choose a tool to get started.",
  canonicalUrl: `${DOMAIN_CONFIG.canonicalOrigin}/`,
  siteName: DOMAIN_CONFIG.brandName,
  ogImage: "/og-image.png",
  primaryKeywords: [
    "free online pdf tools",
    "pdf tools online",
    "free pdf converter",
    "pdf file converter",
    "pdf converter online free",
    "all pdf tools",
  ],
  secondaryKeywords: [
    "online pdf organizer",
    "pdf utilities",
    "pdf document tools",
    "pdf file tools",
    "free pdf software online",
    "pdf tools without registration",
    "browser-based pdf tools",
  ],
} as const;

export const IMAGE_TOOLS_HUB_SEO = {
  title: "Free Online Image Tools – Compress, Resize & Convert | PDFToolkit",
  h1: "Free Online Image Tools",
  description:
    "Compress, resize, crop, edit and convert images online using free image tools.",
  canonicalUrl: `${DOMAIN_CONFIG.canonicalOrigin}/image-tools/`,
  siteName: DOMAIN_CONFIG.brandName,
  ogImage: "/og-image.png",
  primaryKeywords: [
    "free online image tools",
    "compress image online",
    "resize image online",
    "crop image online",
    "free image converter",
  ],
} as const;

function normalizeCanonicalPath(path: string): string {
  if (!path || path === "/") return "/";
  return path.endsWith("/") ? path : `${path}/`;
}

export function buildInfoPageMetadata(params: {
  title: string;
  description: string;
  path: string;
  ogImage?: string;
}) {
  const canonicalUrl = `${DOMAIN_CONFIG.canonicalOrigin}${normalizeCanonicalPath(params.path)}`;
  const ogImage = params.ogImage ?? "/og-image.png";
  return {
    title: params.title,
    description: params.description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: params.title,
      description: params.description,
      url: canonicalUrl,
      siteName: DOMAIN_CONFIG.brandName,
      type: "website" as const,
      locale: "en_US",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${params.title} — ${DOMAIN_CONFIG.brandName}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image" as const,
      title: params.title,
      description: params.description,
      images: [ogImage],
    },
  };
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
  };
}

export function buildWebPageJsonLd(params: {
  title: string;
  description: string;
  path: string;
}): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: params.title,
    description: params.description,
    url: `${DOMAIN_CONFIG.canonicalOrigin}${normalizeCanonicalPath(params.path)}`,
    inLanguage: "en",
    isPartOf: {
      "@type": "WebSite",
      name: DOMAIN_CONFIG.brandName,
      url: HOMEPAGE_SEO.canonicalUrl,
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
  items: readonly { question: string; answer: string }[],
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
  items: readonly { name: string; path: string }[],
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
  tool: ToolDefinition,
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: `${tool.name} — ${DOMAIN_CONFIG.brandName}`,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    browserRequirements:
      tool.category === "pdf"
        ? "Requires JavaScript and WebAssembly"
        : "Requires JavaScript and browser image processing support",
    isAccessibleForFree: true,
    inLanguage: "en",
    url: `${DOMAIN_CONFIG.canonicalOrigin}/${tool.slug}/`,
    description: tool.seoDescription,
    image: `${DOMAIN_CONFIG.canonicalOrigin}/og/${tool.slug}.png`,
    provider: {
      "@type": "Organization",
      name: DOMAIN_CONFIG.brandName,
      url: DOMAIN_CONFIG.canonicalOrigin,
    },
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };
}

export function buildArticleJsonLd(params: {
  title: string;
  description: string;
  path: string;
  publishedDate: string;
  modifiedDate: string;
  image?: string;
}): Record<string, unknown> {
  const url = `${DOMAIN_CONFIG.canonicalOrigin}${normalizeCanonicalPath(params.path)}`;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: params.title,
    description: params.description,
    url,
    mainEntityOfPage: url,
    inLanguage: "en",
    datePublished: params.publishedDate,
    dateModified: params.modifiedDate,
    image: new URL(
      params.image ?? "/og-image.png",
      DOMAIN_CONFIG.canonicalOrigin,
    ).href,
    author: {
      "@type": "Organization",
      name: DOMAIN_CONFIG.brandName,
      url: HOMEPAGE_SEO.canonicalUrl,
    },
    publisher: {
      "@type": "Organization",
      name: DOMAIN_CONFIG.brandName,
      logo: {
        "@type": "ImageObject",
        url: `${DOMAIN_CONFIG.canonicalOrigin}/icon-512x512.png`,
        width: 512,
        height: 512,
      },
    },
  };
}
export * from "./preset-pages";
