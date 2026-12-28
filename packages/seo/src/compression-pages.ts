import type { ToolFaqItem } from "@pdftoolkit/types";

export interface CompressionTargetPageSpec {
  readonly id: string;
  readonly slug: string;
  readonly targetValue: number;
  readonly unit: "kb" | "mb";
  readonly label: string;
  readonly seoTitle: string;
  readonly h1: string;
  readonly metaDescription: string;
  readonly primaryKeyword: string;
  readonly summary: string;
  readonly bestFor: readonly string[];
  readonly example?: {
    readonly input: string;
    readonly result: string;
    readonly ifOver: string;
  };
  readonly tips: readonly string[];
  readonly qualityExpectation: string;
  readonly relatedPresetSlugs: readonly string[];
  readonly relatedGuideSlug: string;
  readonly faqs: readonly ToolFaqItem[];
}

export const COMPRESSION_TARGET_PAGES: readonly CompressionTargetPageSpec[] = [
  {
    id: "compress-pdf-to-50kb",
    slug: "compress-pdf-to-50kb",
    targetValue: 50,
    unit: "kb",
    label: "50 KB",
    seoTitle: "Compress PDF to 50KB Free – No Upload",
    h1: "Compress PDF to 50KB",
    metaDescription:
      "Shrink a PDF toward 50KB for forms and portals in your browser. See a tested example and check that small print is readable before submitting.",
    example: {
      input: "one page with a 480 × 480 image",
      result: "693 KB to 8 KB",
      ifOver:
        "If the file is still over 50 KB, check for blank pages or scanner borders. Rescan just the document and check the smallest numbers at full size.",
    },
    primaryKeyword: "compress pdf to 50kb",
    summary:
      "Designed for strict portal fields that cap single-page ID slips, admit cards, or declaration PDFs at 50 KB.",
    bestFor: [
      "1-page application declarations and signed confirmation slips",
      "Compact digital receipts and single-page registration forms",
      "Text-based PDFs with minimal embedded photography",
    ],
    tips: [
      "Keep the PDF to 1 page before targeting 50 KB—multi-page scans rarely fit under 50 KB cleanly.",
      "Use Remove PDF Pages or Split PDF first if your document contains extra cover or instruction pages.",
      "Review text legibility in your downloaded PDF before submitting to an official portal.",
    ],
    qualityExpectation:
      "Reaching 50 KB on scanned image PDFs requires aggressive image downsampling and lower DPI. Native digital text PDFs compress much more cleanly than camera scans.",
    relatedPresetSlugs: [
      "compress-pdf-to-100kb",
      "compress-pdf-to-200kb",
      "compress-pdf-to-300kb",
    ],
    relatedGuideSlug: "how-to-compress-pdf-to-100kb",
    faqs: [
      {
        question: "Can every PDF be compressed down to 50 KB?",
        answer:
          "No. Single-page text PDFs often reach 50 KB easily, whereas multi-page or dense photo scans may have a physical minimum larger than 50 KB. PDFToolkit provides the closest valid PDF and alerts you if 50 KB cannot be reached.",
      },
      {
        question: "What should I do if a 3-page PDF will not go under 50 KB?",
        answer:
          "Split the PDF into separate pages first or try the 100 KB or 200 KB preset when your portal allows a higher cap.",
      },
      {
        question: "Does PDFToolkit upload my document to reach 50 KB?",
        answer:
          "No. Compression runs locally inside your browser using QPDF WebAssembly and Web Workers.",
      },
      {
        question: "Can I adjust quality if the 50 KB target looks too blurry?",
        answer:
          "Yes. From the result screen, select Change Settings to try a higher target like 100 KB or switch to Recommended mode.",
      },
    ],
  },
  {
    id: "compress-pdf-to-100kb",
    slug: "compress-pdf-to-100kb",
    targetValue: 100,
    unit: "kb",
    label: "100 KB",
    seoTitle: "Compress PDF to 100KB Online Free – No Upload",
    h1: "Compress PDF to 100KB",
    metaDescription:
      "Try the free PDF compressor with a 100 KB target for forms and certificates. Compare file sizes and check readability before you download. No sign-up.",
    example: {
      input: "one page with a 750 × 750 image",
      result: "1.7 MB to 15 KB",
      ifOver:
        "If you miss 100 KB, export the form directly to PDF from the original document. A screenshot of the same form stores each letter as pixels.",
    },
    primaryKeyword: "compress pdf to 100kb",
    summary:
      "Choose a PDF to start with a 100 KB target. Check the final size before submitting your form. Detailed scans may need more space.",
    bestFor: [
      "1-to-2 page resumes and CVs for online job applications",
      "Scanned mark sheets, certificates, and ID proofs capped at 100 KB",
      "Single-page verification letters and bank confirmations",
    ],
    tips: [
      "Crop or scan documents cleanly in portrait orientation before compressing to avoid wasted margin pixels.",
      "Text-first resumes exported from word processors retain sharp vector fonts even near 100 KB.",
      "Check the Compression Details card after processing to confirm original size, final size, and percentage saved.",
    ],
    qualityExpectation:
      "At 100 KB, a short text document may stay clear while a scan can lose detail. Check names, ID numbers and small print in the downloaded copy.",
    relatedPresetSlugs: [
      "compress-pdf-to-50kb",
      "compress-pdf-to-200kb",
      "compress-pdf-to-300kb",
    ],
    relatedGuideSlug: "how-to-compress-pdf-to-100kb",
    faqs: [
      {
        question:
          "How do I compress a PDF to 100 KB without losing readability?",
        answer:
          "Start with the original PDF, select Compress PDF and zoom in on small text in the result. If a scan looks blurred, try a cleaner scan or export the document directly as a PDF.",
      },
      {
        question: "Is 100 KB guaranteed for large multi-page PDFs?",
        answer:
          "100 KB is a best-effort target. If the file stays above the limit, download the available result or try again with fewer pages. Higher image compression can make small text harder to read.",
      },
      {
        question: "Why is my scanned PDF still larger than 100 KB?",
        answer:
          "Scanned pages are images, and detailed text or several pages can use more than 100 KB even after compression. Keep the original, remove unnecessary pages if the recipient allows it, and check the smallest text in the result before uploading.",
      },
      {
        question:
          "How does PDFToolkit handle a certificate during compression?",
        answer:
          "The compression workspace processes the selected certificate in your browser. Check the downloaded copy before sharing it.",
      },
      {
        question: "Where can I check whether the PDF is below 100 KB?",
        answer:
          "Compare the actual output size and target status in the result. If the result is close to the limit, check the downloaded file size too, since the portal may interpret KB differently.",
      },
      {
        question: "Can I compress multiple PDFs to 100 KB at once?",
        answer:
          "Yes. Desktop mode supports up to 5 PDFs per batch and bundles multi-file outputs into a convenient ZIP.",
      },
    ],
  },
  {
    id: "compress-pdf-to-200kb",
    slug: "compress-pdf-to-200kb",
    targetValue: 200,
    unit: "kb",
    label: "200 KB",
    seoTitle: "Compress PDF to 200KB Free – No Upload",
    h1: "Compress PDF to 200KB",
    metaDescription:
      "Reduce a PDF toward 200KB for applications and document uploads. See a two-page example and compare the original and final sizes in your browser.",
    example: {
      input: "two pages, each with a 900 × 900 image",
      result: "4.9 MB to 19 KB",
      ifOver:
        "If the file exceeds 200 KB, inspect each scan for large backgrounds. Try grayscale if colour is optional, then check stamps and signatures on every page.",
    },
    primaryKeyword: "compress pdf to 200kb",
    summary:
      "The most versatile target for multi-page resumes, transcripts, and portal uploads requiring under 200 KB.",
    bestFor: [
      "2-to-4 page resumes, cover letters, and supporting documents",
      "Academic transcripts and multi-page scanned certificates",
      "Visa, passport, and KYC document uploads capped at 200 KB",
    ],
    tips: [
      "If you need to combine two certificates first, run Merge PDF and then launch the 200 KB compressor.",
      "Compare the before-and-after byte sizes on the result screen before clicking Download PDF.",
      "If a file is still slightly over 200 KB, remove blank pages or try splitting unnecessary attachments.",
    ],
    qualityExpectation:
      "200 KB strikes an ideal balance between readable scanned pages and strict online portal requirements.",
    relatedPresetSlugs: [
      "compress-pdf-to-100kb",
      "compress-pdf-to-300kb",
      "compress-pdf-to-500kb",
    ],
    relatedGuideSlug: "how-to-compress-pdf-to-200kb",
    faqs: [
      {
        question: "Why do many portals ask for a PDF under 200 KB?",
        answer:
          "200 KB is large enough to keep 1–3 pages of scanned IDs or certificates readable while keeping portal storage and verification fast.",
      },
      {
        question: "Does the 200 KB preset pre-select my target automatically?",
        answer:
          "Yes. Clicking Select PDF files opens the Compress PDF workspace with Custom Target Size pre-set to 200 KB.",
      },
      {
        question: "What happens if my PDF is already under 200 KB?",
        answer:
          "PDFToolkit still runs safe structural optimization and reports the final size without bloating your document.",
      },
      {
        question: "Can I use Compress PDF to 200 KB on my phone?",
        answer:
          "Yes. The mobile workspace automatically applies safe device limits so your browser stays responsive.",
      },
    ],
  },
  {
    id: "compress-pdf-to-300kb",
    slug: "compress-pdf-to-300kb",
    targetValue: 300,
    unit: "kb",
    label: "300 KB",
    seoTitle: "Compress PDF to 300KB Online Free",
    h1: "Compress PDF to 300KB",
    metaDescription:
      "Reduce PDF file size toward 300KB for online document submissions. Adjust compression settings to balance file size and readability.",
    primaryKeyword: "compress pdf to 300kb",
    summary:
      "Great for multi-page scanned PDFs, university transcripts, and verification packets needing extra visual clarity.",
    bestFor: [
      "3-to-5 page scanned certificates and transcripts",
      "Signed agreements and multi-page application forms",
      "Documents containing stamps, seals, or handwritten signatures",
    ],
    tips: [
      "Choose 300 KB over 100 KB when small stamps or handwritten signatures need extra legibility.",
      "Remove extra instruction sheets beforehand using Remove PDF Pages to preserve higher resolution for key pages.",
    ],
    qualityExpectation:
      "300 KB preserves sharper embedded images for stamps, seals, and multi-page scans than tighter 50–100 KB targets.",
    relatedPresetSlugs: [
      "compress-pdf-to-200kb",
      "compress-pdf-to-500kb",
      "compress-pdf-to-1mb",
    ],
    relatedGuideSlug: "how-to-compress-pdf-to-200kb",
    faqs: [
      {
        question: "When should I pick 300 KB instead of 200 KB?",
        answer:
          "Pick 300 KB whenever your upload portal allows it and your PDF has 3–5 scanned pages, stamps, or small table figures.",
      },
      {
        question: "Are watermarks added to compressed PDFs?",
        answer:
          "Never. All compressed PDFs are completely watermark-free and free to download.",
      },
      {
        question: "Will selectable text remain searchable?",
        answer:
          "Yes. Native vector text remains selectable and searchable after QPDF WebAssembly compression.",
      },
    ],
  },
  {
    id: "compress-pdf-to-500kb",
    slug: "compress-pdf-to-500kb",
    targetValue: 500,
    unit: "kb",
    label: "500 KB",
    seoTitle: "Compress PDF to 500KB Online Free",
    h1: "Compress PDF to 500KB",
    metaDescription:
      "Make large PDF documents smaller with a 500KB compression target. Optimize files for email attachments and online uploads.",
    primaryKeyword: "compress pdf to 500kb",
    summary:
      "Ideal threshold for detailed resumes, client proposals, invoices, and HR onboarding packets under 500 KB.",
    bestFor: [
      "Multi-page business proposals, invoices, and statements",
      "HR onboarding packets and combined job portfolios",
      "Illustrated reports needing clean diagrams under 500 KB",
    ],
    tips: [
      "500 KB gives plenty of headroom for multi-page text and clean embedded charts.",
      "If your original file is 10–15 MB with high-resolution camera photos, 500 KB works best on 5–10 pages or fewer.",
    ],
    qualityExpectation:
      "At 500 KB, multi-page documents usually keep crisp typography and clean embedded graphics with minimal visible compression.",
    relatedPresetSlugs: [
      "compress-pdf-to-200kb",
      "compress-pdf-to-300kb",
      "compress-pdf-to-1mb",
    ],
    relatedGuideSlug: "how-to-compress-pdf-without-losing-quality",
    faqs: [
      {
        question: "Is 500 KB enough for a multi-page portfolio or resume?",
        answer:
          "Yes. For most 2–8 page resumes and business reports, 500 KB maintains high visual clarity while uploading fast on slow connections.",
      },
      {
        question: "Can I batch-compress several PDFs to 500 KB?",
        answer: "Yes, up to 5 PDFs per batch on desktop.",
      },
      {
        question: "Does compression work offline after the page loads?",
        answer:
          "All PDF compression logic runs inside your browser via WebAssembly and Web Workers without sending files to a remote server.",
      },
    ],
  },
  {
    id: "compress-pdf-to-1mb",
    slug: "compress-pdf-to-1mb",
    targetValue: 1,
    unit: "mb",
    label: "1 MB",
    seoTitle: "Compress PDF to 1MB Online Free",
    h1: "Compress PDF to 1MB",
    metaDescription:
      "Reduce PDF file size toward 1MB for email, document sharing and online applications. Download your compressed PDF after checking its size.",
    primaryKeyword: "compress pdf to 1mb",
    summary:
      "High-clarity PDF compression toward 1 MB for image-rich reports, slide decks, and academic submissions.",
    bestFor: [
      "Image-rich slide decks and design portfolios",
      "Academic papers and dissertations with embedded charts",
      "Client deliverables and product brochures capped at 1 MB",
    ],
    tips: [
      "Use 1 MB when presenting detailed product photos or technical charts where image clarity matters.",
      "You can fine-tune the target (e.g., 1.25 MB or 900 KB) inside the workspace if needed.",
    ],
    qualityExpectation:
      "1 MB preserves strong visual detail for multi-page illustrated PDFs while still cutting bloated export sizes dramatically.",
    relatedPresetSlugs: [
      "compress-pdf-to-500kb",
      "compress-pdf-to-2mb",
      "compress-pdf-to-5mb",
    ],
    relatedGuideSlug: "how-to-compress-pdf-without-losing-quality",
    faqs: [
      {
        question: "How much quality is lost when compressing a PDF to 1 MB?",
        answer:
          "For typical 5–20 page office reports, 1 MB retains crisp text and clean visuals while stripping redundant PDF streams and oversized image DPI.",
      },
      {
        question: "Can I adjust the target from 1 MB to 1.5 MB?",
        answer:
          "Yes. Inside the Compress PDF workspace you can enter any decimal MB or KB value between 10 KB and 20 MB.",
      },
      {
        question: "Are my files uploaded to cloud storage?",
        answer: "No. Everything executes locally inside your browser.",
      },
    ],
  },
  {
    id: "compress-pdf-to-2mb",
    slug: "compress-pdf-to-2mb",
    targetValue: 2,
    unit: "mb",
    label: "2 MB",
    seoTitle: "Compress PDF to 2MB Online Free",
    h1: "Compress PDF to 2MB",
    metaDescription:
      "Compress large PDF documents toward 2MB for job applications, document portals and file sharing while balancing size and quality.",
    primaryKeyword: "compress pdf to 2mb",
    summary:
      "Built for larger portfolios, catalogs, and presentation handouts that must fit a 2 MB upload limit.",
    bestFor: [
      "Architecture, UX, and photography PDF portfolios",
      "Multi-page e-books, catalogs, and training manuals",
      "University portal submissions capped at 2 MB",
    ],
    tips: [
      "2 MB keeps multi-page illustrated spreads sharp while trimming unoptimized embedded images.",
      "Desktop mode supports input PDFs up to 20 MB and 200 pages.",
    ],
    qualityExpectation:
      "At 2 MB, most brochures and portfolios retain near-original visual clarity across dozens of pages.",
    relatedPresetSlugs: [
      "compress-pdf-to-1mb",
      "compress-pdf-to-5mb",
      "compress-pdf-to-500kb",
    ],
    relatedGuideSlug: "how-to-reduce-pdf-size-for-email",
    faqs: [
      {
        question: "Can I shrink a 15 MB portfolio PDF to 2 MB?",
        answer:
          "In many cases yes—especially when the original PDF contains uncompressed camera photos or redundant design export data. Results depend on page count and image density.",
      },
      {
        question: "What is the maximum input PDF size supported?",
        answer:
          "Desktop limits support up to 20 MB per PDF (200 pages max). Mobile limits are automatically scaled for device stability.",
      },
    ],
  },
  {
    id: "compress-pdf-to-5mb",
    slug: "compress-pdf-to-5mb",
    targetValue: 5,
    unit: "mb",
    label: "5 MB",
    seoTitle: "Compress PDF to 5MB Online Free",
    h1: "Compress PDF to 5MB",
    metaDescription:
      "Reduce large PDF files toward 5MB for convenient sharing and online uploads. Adjust compression and download your optimized document.",
    primaryKeyword: "compress pdf to 5mb",
    summary:
      "Light optimization toward 5 MB for large multi-chapter PDFs, high-resolution reports, and email attachments.",
    bestFor: [
      "Long annual reports and technical documentation",
      "High-resolution catalogs and multi-chapter books",
      "Large PDFs needing fast email attachment delivery",
    ],
    tips: [
      "Ideal when you want maximum visual fidelity while avoiding 10–20 MB email bounces.",
      "If your document exceeds 200 pages, split it into chapters with Split PDF before compressing.",
    ],
    qualityExpectation:
      "5 MB applies light, high-fidelity optimization that keeps detailed photography and vector illustrations crisp.",
    relatedPresetSlugs: [
      "compress-pdf-to-2mb",
      "compress-pdf-to-1mb",
      "compress-pdf-to-500kb",
    ],
    relatedGuideSlug: "how-to-reduce-pdf-size-for-email",
    faqs: [
      {
        question: "Why compress a PDF to 5 MB for email?",
        answer:
          "Many corporate email servers and web forms enforce strict attachment caps between 5 MB and 10 MB, and smaller files send much faster on mobile networks.",
      },
      {
        question: "Will 5 MB compression preserve high-resolution images?",
        answer:
          "Yes. Light optimization prioritizes image quality and structural stream cleanup before downsampling.",
      },
    ],
  },
];

export function getCompressionTargetPage(
  slug: string,
): CompressionTargetPageSpec | undefined {
  return COMPRESSION_TARGET_PAGES.find((p) => p.slug === slug);
}
