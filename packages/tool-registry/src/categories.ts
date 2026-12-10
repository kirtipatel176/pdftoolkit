import type { ToolDefinition } from "@pdftoolkit/types";

export interface CategoryPageDefinition {
  slug: string;
  path: string;
  title: string;
  heading: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  filter: (tool: ToolDefinition) => boolean;
  relatedCategories: readonly string[];
  faqs: readonly { question: string; answer: string }[];
}

export const CATEGORY_PAGES: readonly CategoryPageDefinition[] = [
  {
    slug: "tools",
    path: "/tools",
    title: "All Tools",
    heading: "All PDF, Image & Application Tools",
    description:
      "Browse all 32 planned PDFToolkit utilities in one place. Free, fast, and privacy-first.",
    seoTitle: "All 32 Online PDF & Image Tools | PDFToolkit",
    seoDescription:
      "Explore all 32 PDF, image, compression, conversion, security, and application tools on PDFToolkit.",
    filter: () => true,
    relatedCategories: ["pdf-tools", "image-tools", "compression-tools"],
    faqs: [
      {
        question: "Are all 32 tools free to use without registration?",
        answer:
          "Yes. Every tool on PDFToolkit is free with no login, no subscription, and no watermarks.",
      },
      {
        question: "Where do my files get processed?",
        answer:
          "Browser-first tools run locally in your browser inside the isolated tools.pdftoolkit.in workspace.",
      },
    ],
  },
  {
    slug: "pdf-tools",
    path: "/pdf-tools",
    title: "PDF Tools",
    heading: "Online PDF Tools",
    description:
      "Merge, split, compress, convert, rotate, organize, and secure PDF documents.",
    seoTitle: "Free Online PDF Tools – Merge, Split, Compress | PDFToolkit",
    seoDescription:
      "14 essential PDF tools including Merge PDF, Split PDF, Compress PDF, PDF to JPG, and Protect PDF.",
    filter: (tool) => tool.category === "pdf",
    relatedCategories: ["compression-tools", "conversion-tools", "pdf-security"],
    faqs: [
      {
        question: "What is the maximum PDF file size?",
        answer:
          "Desktop limits support up to 20 MB per PDF and 200 pages per file (50 MB / 300 combined pages per batch).",
      },
    ],
  },
  {
    slug: "image-tools",
    path: "/image-tools",
    title: "Image Tools",
    heading: "Online Image Tools",
    description:
      "Compress, resize, crop, rotate, flip, and convert JPG, PNG, WebP, and HEIC images.",
    seoTitle: "Free Online Image Tools – Compress, Resize, Convert | PDFToolkit",
    seoDescription:
      "12 browser-first image tools for JPG, PNG, WebP, and HEIC optimization and conversion.",
    filter: (tool) => tool.category === "image",
    relatedCategories: ["compression-tools", "conversion-tools", "application-tools"],
    faqs: [
      {
        question: "Do image tools preserve PNG and WebP transparency?",
        answer:
          "Yes. Transparency is preserved by default for PNG and WebP outputs, with configurable background fill when converting to JPG.",
      },
    ],
  },
  {
    slug: "compression-tools",
    path: "/compression-tools",
    title: "Compression Tools",
    heading: "PDF & Image Compression Tools",
    description:
      "Shrink PDFs and photos with recommended presets or exact KB/MB target sizes.",
    seoTitle: "PDF & Image Compression Tools – Target KB/MB | PDFToolkit",
    seoDescription:
      "Reduce PDF and image file sizes for email, web, and application portals.",
    filter: (tool) => tool.accentCategory === "compression" || tool.id.includes("size-reducer"),
    relatedCategories: ["pdf-tools", "image-tools", "application-tools"],
    faqs: [
      {
        question: "Is an exact KB target size always guaranteed?",
        answer:
          "Target sizes are best-effort goals. If reaching an exact size would cause unacceptable quality loss, PDFToolkit warns you clearly.",
      },
    ],
  },
  {
    slug: "conversion-tools",
    path: "/conversion-tools",
    title: "Conversion Tools",
    heading: "Document & Image Conversion Tools",
    description:
      "Convert between PDF, JPG, PNG, WebP, and iPhone HEIC formats cleanly.",
    seoTitle: "PDF & Image Conversion Tools Online Free | PDFToolkit",
    seoDescription:
      "Convert PDF to JPG/PNG, JPG/PNG to PDF, WebP, and HEIC images online.",
    filter: (tool) => tool.accentCategory === "conversion",
    relatedCategories: ["pdf-tools", "image-tools", "tools"],
    faqs: [
      {
        question: "Which image formats are supported for conversion?",
        answer:
          "PDFToolkit supports JPG, JPEG, PNG, WebP, and HEIC (where browser/decoder support is available).",
      },
    ],
  },
  {
    slug: "pdf-security",
    path: "/pdf-security",
    title: "PDF Security",
    heading: "PDF Security & Protection Tools",
    description:
      "Encrypt PDFs with password protection or remove authorized passwords safely.",
    seoTitle: "PDF Security Tools – Protect & Unlock PDF | PDFToolkit",
    seoDescription:
      "Protect sensitive PDF documents with passwords or unlock authorized PDFs without storing credentials.",
    filter: (tool) => tool.accentCategory === "security",
    relatedCategories: ["pdf-tools", "tools"],
    faqs: [
      {
        question: "Does PDFToolkit store my PDF password?",
        answer:
          "Never. Passwords are never logged or stored, and password attempts are rate-limited (5 attempts with a 60-second cooldown).",
      },
    ],
  },
  {
    slug: "application-tools",
    path: "/application-tools",
    title: "Application Tools",
    heading: "Application & Form Utility Tools",
    description:
      "Hit exact portal limits for PDFs, passport photos, scanned signatures, and DPI metadata.",
    seoTitle: "Application Form Tools – Photo, Signature & PDF Size | PDFToolkit",
    seoDescription:
      "Prepare photos, signatures, scanned documents, and PDFs for official portals and exams.",
    filter: (tool) => tool.category === "application",
    relatedCategories: ["compression-tools", "image-tools", "pdf-tools"],
    faqs: [
      {
        question: "Can I resize a signature or photo to exact KB limits?",
        answer:
          "Yes. Application tools include presets for 10 KB, 20 KB, 50 KB, 100 KB, and 200 KB portal requirements.",
      },
    ],
  },
];

export function getCategoryBySlug(slug: string): CategoryPageDefinition | undefined {
  return CATEGORY_PAGES.find((c) => c.slug === slug);
}
