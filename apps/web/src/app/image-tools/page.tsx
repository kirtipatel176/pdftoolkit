import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  IMAGE_TOOLS_HUB_SEO,
} from "@pdftoolkit/seo";
import { getCategoryBySlug } from "@pdftoolkit/tool-registry";
import { getCategoryMetadata } from "@/components/tools/category-page-view";
import { ImageToolsLandingView } from "@/components/tools/image-tools-landing";

export const metadata = getCategoryMetadata("image-tools");

export default function ImageToolsPage() {
  const category = getCategoryBySlug("image-tools");
  const jsonLd = [
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Image Tools", path: "/image-tools" },
    ]),
    ...(category?.faqs.length ? [buildFaqJsonLd(category.faqs)] : []),
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: IMAGE_TOOLS_HUB_SEO.h1,
      description: IMAGE_TOOLS_HUB_SEO.description,
      url: IMAGE_TOOLS_HUB_SEO.canonicalUrl,
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ImageToolsLandingView />
    </>
  );
}
