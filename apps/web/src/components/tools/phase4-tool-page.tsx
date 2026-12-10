import type { Metadata } from "next";
import { DOMAIN_CONFIG } from "@pdftoolkit/config";
import { getToolById } from "@pdftoolkit/tool-registry";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildSoftwareAppJsonLd,
  getToolSeoEntry,
  getVerifiedToolSeoContent,
} from "@pdftoolkit/seo";
import { ToolPageLayout } from "@/components/tools/tool-page-layout";

export function getPhase4ToolMetadata(toolId: string): Metadata {
  const tool = getToolById(toolId);
  const seoEntry = getToolSeoEntry(toolId);
  if (!tool || !seoEntry) return {};

  return {
    title: seoEntry.seoTitle,
    description: seoEntry.metaDescription,
    alternates: { canonical: seoEntry.canonicalUrl },
    openGraph: {
      title: seoEntry.ogTitle,
      description: seoEntry.ogDescription,
      url: seoEntry.canonicalUrl,
      siteName: DOMAIN_CONFIG.brandName,
      type: "website",
      locale: "en_US",
      images: [
        {
          url: seoEntry.ogImage,
          width: 1200,
          height: 630,
          alt: seoEntry.h1,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: seoEntry.ogTitle,
      description: seoEntry.ogDescription,
      images: [seoEntry.ogImage],
    },
    robots: seoEntry.indexingEligibility
      ? { index: true, follow: true }
      : { index: false, follow: false },
  };
}

export function Phase4ToolLandingPage({
  toolId,
  steps,
  benefits,
  faqs,
}: {
  toolId: string;
  steps?: readonly string[];
  benefits?: readonly string[];
  faqs?: readonly { question: string; answer: string }[];
}) {
  const tool = getToolById(toolId);
  if (!tool) return null;

  const seoContent = getVerifiedToolSeoContent(toolId);
  const resolvedFaqs =
    faqs && faqs.length > 0 ? faqs : seoContent?.faqs ?? [];

  const jsonLd = [
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "PDF Tools", path: "/pdf-tools/" },
      { name: tool.name, path: `/${tool.slug}/` },
    ]),
    buildSoftwareAppJsonLd(tool),
    ...(resolvedFaqs.length > 0 ? [buildFaqJsonLd(resolvedFaqs)] : []),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ToolPageLayout
        tool={tool}
        steps={steps}
        benefits={benefits}
        faqs={resolvedFaqs}
      />
    </>
  );
}
