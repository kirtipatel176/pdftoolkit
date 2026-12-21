import { RELEASE_CONFIG } from "@pdftoolkit/config";
import type { ToolDefinition } from "@pdftoolkit/types";
import { isToolEnabledForRelease } from "./queries";

export interface CategoryPageDefinition {
  slug: string;
  path: string;
  title: string;
  heading: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  enabled: boolean;
  filter: (tool: ToolDefinition) => boolean;
  relatedCategories: readonly string[];
  faqs: readonly { question: string; answer: string }[];
}

export const CATEGORY_PAGES: readonly CategoryPageDefinition[] = [
  {
    slug: "tools",
    path: "/tools",
    title: "All Tools",
    heading: "All Free Online PDF & Image Tools",
    description:
      "Browse all verified PDF and image tools on PDFToolkit. Free, fast, private browser-based processing with no registration required.",
    seoTitle: "All Free Online PDF & Image Tools | PDFToolkit",
    seoDescription:
      "Explore all verified PDF and image tools on PDFToolkit to merge, split, compress, resize, crop, convert, and protect files.",
    enabled: RELEASE_CONFIG.ENABLE_PDF_TOOLS,
    filter: (tool) => isToolEnabledForRelease(tool),
    relatedCategories: [
      "pdf-tools",
      "image-tools",
      "organize-pdf-tools",
      "convert-pdf",
    ],
    faqs: [
      {
        question:
          "Are all PDF and image tools free to use without registration?",
        answer:
          "Yes. Every enabled tool on PDFToolkit is free with no account, no subscription, and no watermarks.",
      },
      {
        question: "Where are my PDF and image files processed?",
        answer:
          "All enabled PDF and image tools process your files locally in your browser inside the ad-free workspace.",
      },
    ],
  },
  {
    slug: "pdf-tools",
    path: "/pdf-tools",
    title: "PDF Tools",
    heading: "Online PDF Tools",
    description:
      "Merge, split, compress, convert, rotate, organize, and secure PDF documents directly in your browser.",
    seoTitle: "Free Online PDF Tools – Merge, Split, Compress | PDFToolkit",
    seoDescription:
      "19 verified PDF tools including Merge PDF, Split PDF, Compress PDF, PDF to JPG, Unlock PDF, and Protect PDF.",
    enabled: RELEASE_CONFIG.ENABLE_PDF_TOOLS,
    filter: (tool) => isToolEnabledForRelease(tool) && tool.category === "pdf",
    relatedCategories: ["organize-pdf-tools", "convert-pdf", "pdf-security"],
    faqs: [
      {
        question: "What is the maximum PDF file size?",
        answer:
          "Desktop limits support up to 20 MB per PDF and 200 pages per file (50 MB / 300 combined pages per batch), with stricter limits automatically applied on mobile and tablet devices.",
      },
    ],
  },
  {
    slug: "organize-pdf-tools",
    path: "/organize-pdf-tools",
    title: "Organize PDF",
    heading: "Organize & Edit PDF Pages",
    description:
      "Merge, split, rotate, remove pages, extract pages, reorder, and add page numbers to PDF documents.",
    seoTitle: "Organize PDF Pages – Merge, Split, Rotate & Number | PDFToolkit",
    seoDescription:
      "Free browser-first tools to merge, split, rotate, delete, extract, reorder, and number PDF pages.",
    enabled: RELEASE_CONFIG.ENABLE_PDF_TOOLS,
    filter: (tool) =>
      isToolEnabledForRelease(tool) && tool.accentCategory === "pdf",
    relatedCategories: ["compress-pdf-tools", "convert-pdf", "pdf-security"],
    faqs: [
      {
        question: "Can I reorganize pages without uploading my PDF?",
        answer:
          "Yes. All page organization tools run locally in your browser using pdf-lib and PDF.js.",
      },
    ],
  },
  {
    slug: "compress-pdf-tools",
    path: "/compress-pdf-tools",
    title: "Compress PDF",
    heading: "PDF Compression & Target-Size Tools",
    description:
      "Reduce PDF file sizes with Recommended, Maximum Quality, Maximum Compression, or custom KB/MB targets.",
    seoTitle: "Compress PDF Tools – Reduce PDF Size to KB/MB | PDFToolkit",
    seoDescription:
      "Optimize PDF size directly in your browser with structural and image compression plus custom KB/MB target presets.",
    enabled: RELEASE_CONFIG.ENABLE_PDF_TOOLS,
    filter: (tool) =>
      isToolEnabledForRelease(tool) && tool.accentCategory === "compression",
    relatedCategories: ["organize-pdf-tools", "convert-pdf", "pdf-security"],
    faqs: [
      {
        question: "Is an exact KB target size always guaranteed?",
        answer:
          "Target sizes are best-effort goals. If reaching an exact size is not possible within quality and structural limits, PDFToolkit shows the closest valid output.",
      },
    ],
  },
  {
    slug: "convert-pdf",
    path: "/convert-pdf",
    title: "Convert PDF",
    heading: "PDF Conversion Tools",
    description:
      "Convert PDF pages to crisp JPG or lossless PNG images, or combine JPG and PNG images into PDF.",
    seoTitle:
      "Convert PDF Online Free – PDF to JPG, PNG & Image to PDF | PDFToolkit",
    seoDescription:
      "Convert PDF to JPG, PDF to PNG, JPG to PDF, and PNG to PDF cleanly in your browser.",
    enabled: RELEASE_CONFIG.ENABLE_PDF_TOOLS,
    filter: (tool) =>
      isToolEnabledForRelease(tool) && tool.accentCategory === "conversion",
    relatedCategories: [
      "organize-pdf-tools",
      "compress-pdf-tools",
      "pdf-security",
    ],
    faqs: [
      {
        question: "Can I download multiple converted PDF pages at once?",
        answer:
          "Yes. Multi-page PDF to JPG and PDF to PNG conversions support both individual downloads and a bundled ZIP archive.",
      },
    ],
  },
  {
    slug: "pdf-security",
    path: "/pdf-security",
    title: "PDF Security",
    heading: "PDF Security & Protection Tools",
    description:
      "Encrypt PDFs with AES-256 password protection or remove authorized passwords safely.",
    seoTitle: "PDF Security Tools – Protect & Unlock PDF | PDFToolkit",
    seoDescription:
      "Protect sensitive PDF documents with AES-256 encryption or unlock authorized PDFs without storing passwords.",
    enabled: RELEASE_CONFIG.ENABLE_PDF_TOOLS,
    filter: (tool) =>
      isToolEnabledForRelease(tool) && tool.accentCategory === "security",
    relatedCategories: [
      "pdf-tools",
      "compress-pdf-tools",
      "organize-pdf-tools",
    ],
    faqs: [
      {
        question: "Does PDFToolkit store my PDF password?",
        answer:
          "Never. Passwords stay in short-lived browser memory only, are cleared after processing, and failed unlock attempts are limited to 5 per session with a 60-second cooldown.",
      },
    ],
  },
  {
    slug: "image-tools",
    path: "/image-tools",
    title: "Image Tools",
    heading: "Free Online Image Tools",
    description:
      "Compress, resize, crop, edit and convert images online using free image tools.",
    seoTitle:
      "Free Online Image Tools – Compress, Resize & Convert | PDFToolkit",
    seoDescription:
      "Compress, resize, crop, edit and convert JPG, PNG, and WebP images online for free in your browser.",
    enabled: RELEASE_CONFIG.ENABLE_IMAGE_TOOLS,
    filter: (tool) =>
      isToolEnabledForRelease(tool) && tool.category === "image",
    relatedCategories: ["pdf-tools", "convert-pdf", "compress-pdf-tools"],
    faqs: [
      {
        question: "Are PDFToolkit image tools free and private?",
        answer:
          "Yes. All enabled image tools are 100% free with no login and process your images locally in your browser.",
      },
      {
        question: "Which image formats are supported?",
        answer:
          "The current image tools support JPG/JPEG, PNG, and WebP formats, including batch processing for compression, resizing, and format conversions.",
      },
      {
        question: "What are the image size and dimension limits?",
        answer:
          "Desktop limits support up to 20 MB per image, 12,000 × 12,000 pixels, 40 megapixels, and up to 10 images per batch, with conservative limits on mobile devices.",
      },
    ],
  },
  {
    slug: "application-tools",
    path: "/application-tools",
    title: "Application Tools",
    heading: "Application & Form Utility Tools",
    description:
      "Prepare photos, signatures, and scanned documents for application portals.",
    seoTitle: "Application Form Tools | PDFToolkit",
    seoDescription:
      "Application form utilities (scheduled for a future release).",
    enabled: RELEASE_CONFIG.ENABLE_APPLICATION_TOOLS,
    filter: (tool) =>
      isToolEnabledForRelease(tool) && tool.category === "application",
    relatedCategories: ["pdf-tools"],
    faqs: [],
  },
];

export function getEnabledCategories(): readonly CategoryPageDefinition[] {
  return CATEGORY_PAGES.filter((c) => c.enabled);
}

export function getCategoryBySlug(
  slug: string,
): CategoryPageDefinition | undefined {
  return CATEGORY_PAGES.find((c) => c.slug === slug && c.enabled);
}
