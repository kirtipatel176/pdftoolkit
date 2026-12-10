import type { Metadata } from "next";
import { getToolById } from "@pdftoolkit/tool-registry";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildSoftwareAppJsonLd,
} from "@pdftoolkit/seo";
import { ToolPageLayout } from "@/components/tools/tool-page-layout";

const tool = getToolById("compress-image")!;

export const metadata: Metadata = {
  title: tool.seoTitle,
  description: tool.seoDescription,
  robots: { index: false, follow: true },
};

const FAQS = [
  {
    question: "Which image formats are supported?",
    answer:
      "JPG, JPEG, PNG, and WebP are supported for compression, with transparency preservation for PNG and WebP.",
  },
  {
    question: "Can I remove EXIF metadata when compressing?",
    answer:
      "Yes. Optional EXIF metadata removal is enabled by default in Advanced Settings.",
  },
];

export default function CompressImagePage() {
  const jsonLd = [
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Image Tools", path: "/image-tools" },
      { name: tool.name, path: `/${tool.slug}` },
    ]),
    buildSoftwareAppJsonLd(tool),
    buildFaqJsonLd(FAQS),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ToolPageLayout
        tool={tool}
        steps={[
          "Open the isolated Compress Image workspace.",
          "Select or drop JPG, PNG, or WebP images (up to 10 files per batch).",
          "Adjust quality, custom target KB/MB, dimensions, or output format.",
          "Click Compress Image and download individual files or a ZIP bundle.",
        ]}
        benefits={[
          "Browser-only architecture keeps images on your device.",
          "Supports aspect ratio lock, transparency preservation, and EXIF stripping.",
          "Batch compression with ZIP download support.",
        ]}
        faqs={FAQS}
      />
    </>
  );
}
