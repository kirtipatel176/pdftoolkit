import * as React from "react";
import type { Metadata } from "next";
import { DOMAIN_CONFIG } from "@pdftoolkit/config";
import { getCategoryBySlug } from "@pdftoolkit/tool-registry";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildWebPageJsonLd,
} from "@pdftoolkit/seo";
import { ToolCategoryLayout } from "@/components/tools/tool-category-layout";

export function getCategoryMetadata(slug: string): Metadata {
  const category = getCategoryBySlug(slug);
  if (!category) return {};
  const canonicalUrl = `${DOMAIN_CONFIG.canonicalOrigin}${category.path}/`;
  return {
    title: category.seoTitle,
    description: category.seoDescription,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: category.seoTitle,
      description: category.seoDescription,
      url: canonicalUrl,
      siteName: DOMAIN_CONFIG.brandName,
      type: "website",
      locale: "en_US",
      images: [
        {
          url: "/og-image.png",
          width: 1200,
          height: 630,
          alt: `${category.title} — ${DOMAIN_CONFIG.brandName}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: category.seoTitle,
      description: category.seoDescription,
      images: ["/og-image.png"],
    },
  };
}

export function CategoryPageView({ slug }: { slug: string }) {
  const category = getCategoryBySlug(slug);
  if (!category) return null;

  const jsonLd = [
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: category.title, path: category.path },
    ]),
    buildWebPageJsonLd({
      title: category.seoTitle,
      description: category.seoDescription,
      path: category.path,
    }),
    buildFaqJsonLd(category.faqs),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ToolCategoryLayout categorySlug={category.slug} />
    </>
  );
}
