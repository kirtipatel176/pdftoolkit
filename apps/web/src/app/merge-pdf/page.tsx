import type { Metadata } from "next";
import { getToolById } from "@pdftoolkit/tool-registry";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildSoftwareAppJsonLd,
} from "@pdftoolkit/seo";
import { ToolPageLayout } from "@/components/tools/tool-page-layout";

const tool = getToolById("merge-pdf")!;

export const metadata: Metadata = {
  title: tool.seoTitle,
  description: tool.seoDescription,
  robots: { index: true, follow: true },
};

const FAQS = [
  {
    question: "How many PDF files can I merge at once?",
    answer:
      "Desktop limits support up to 10 PDF files per batch (up to 50 MB total and 300 combined pages).",
  },
  {
    question: "Can I reorder files before merging?",
    answer:
      "Yes. You can drag-and-drop file cards or use the keyboard-accessible up/down controls in the workspace.",
  },
];

export default function MergePdfPage() {
  const jsonLd = [
    buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "PDF Tools", path: "/pdf-tools" },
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
          "Open the isolated Merge PDF workspace.",
          "Select or drop two or more PDF files.",
          "Reorder files using drag-and-drop or arrow buttons, and set an output filename.",
          "Click Merge PDF to combine them into one document.",
        ]}
        benefits={[
          "Multi-file selection with instant batch size and count checks.",
          "Accessible drag-and-drop and keyboard reordering.",
          "Zero watermarks and no account required.",
        ]}
        faqs={FAQS}
      />
    </>
  );
}
