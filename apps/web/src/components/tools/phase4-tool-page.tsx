import type { Metadata } from "next";
import { DOMAIN_CONFIG } from "@pdftoolkit/config";
import { getToolById } from "@pdftoolkit/tool-registry";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildSoftwareAppJsonLd,
} from "@pdftoolkit/seo";
import { ToolPageLayout } from "@/components/tools/tool-page-layout";

export function getPhase4ToolMetadata(toolId: string): Metadata {
  const tool = getToolById(toolId);
  if (!tool) return {};
  const canonicalUrl = `${DOMAIN_CONFIG.canonicalOrigin}/${tool.slug}/`;
  return {
    title: tool.seoTitle,
    description: tool.seoDescription,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: tool.seoTitle,
      description: tool.seoDescription,
      url: canonicalUrl,
      type: "website",
    },
    robots: { index: true, follow: true },
  };
}

export function Phase4ToolLandingPage({
  toolId,
  steps,
  benefits,
  faqs,
}: {
  toolId: string;
  steps: readonly string[];
  benefits: readonly string[];
  faqs: readonly { question: string; answer: string }[];
}) {
  const tool = getToolById(toolId);
  if (!tool) return null;

  const jsonLd = [
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "PDF Tools", path: "/pdf-tools" },
      { name: tool.name, path: `/${tool.slug}` },
    ]),
    buildSoftwareAppJsonLd(tool),
    buildFaqJsonLd(faqs),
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
        faqs={faqs}
      />
    </>
  );
}
