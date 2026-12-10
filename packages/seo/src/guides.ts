export interface SeoGuideOutline {
  readonly slug: string;
  readonly title: string;
  readonly h1: string;
  readonly metaDescription: string;
  readonly primaryKeyword: string;
  readonly targetToolIds: readonly string[];
  readonly status: "planned" | "published";
  readonly outline: readonly string[];
}

export const SEO_GUIDE_STRUCTURE: readonly SeoGuideOutline[] = [
  {
    slug: "how-to-compress-pdf-to-200kb",
    title: "How to Compress a PDF to 200 KB Online Free | PDFToolkit",
    h1: "How to Compress a PDF to 200 KB",
    metaDescription:
      "Learn how to reduce a PDF file toward 200 KB for job portals and forms while keeping text readable.",
    primaryKeyword: "how to compress a pdf to 200 kb",
    targetToolIds: ["compress-pdf"],
    status: "planned",
    outline: [
      "Why portals enforce 200 KB PDF upload limits",
      "How to use PDFToolkit Compress PDF with the 200 KB preset",
      "What to do if a scanned PDF needs extra reduction (splitting or image DPI)",
      "Privacy and local WebAssembly compression behavior",
    ],
  },
  {
    slug: "how-to-reduce-pdf-size-for-email",
    title: "How to Reduce PDF Size for Email Attachments | PDFToolkit",
    h1: "How to Reduce PDF Size for Email",
    metaDescription:
      "Shrink large PDF files to fit email attachment limits using browser-based compression presets.",
    primaryKeyword: "reduce pdf size for email",
    targetToolIds: ["compress-pdf", "split-pdf"],
    status: "planned",
    outline: [
      "Common email attachment limits (10 MB, 20 MB, 25 MB)",
      "Choosing Recommended vs Maximum Compression vs 5 MB target",
      "Splitting oversized multi-chapter PDFs when compression alone is not enough",
    ],
  },
  {
    slug: "how-to-combine-multiple-pdf-files",
    title: "How to Combine Multiple PDF Files into One | PDFToolkit",
    h1: "How to Combine Multiple PDF Files",
    metaDescription:
      "Step-by-step guide to merging and reordering multiple PDF documents in your browser without registration.",
    primaryKeyword: "how to combine multiple pdf files",
    targetToolIds: ["merge-pdf", "organize-pdf", "add-page-numbers"],
    status: "planned",
    outline: [
      "Preparing and ordering PDF files before merging",
      "Using Merge PDF and Organize PDF to arrange pages",
      "Adding consistent page numbers after combining documents",
    ],
  },
  {
    slug: "how-to-convert-jpg-images-into-pdf",
    title: "How to Convert JPG Images into a PDF | PDFToolkit",
    h1: "How to Convert JPG Images into a PDF",
    metaDescription:
      "Turn one or multiple JPG photos into an ordered A4 or Letter PDF without losing image clarity.",
    primaryKeyword: "how to convert jpg to pdf",
    targetToolIds: ["jpg-to-pdf", "compress-pdf"],
    status: "planned",
    outline: [
      "Choosing page size (A4, Letter, Fit-to-image) and orientation",
      "Combining multiple photos into a single PDF",
      "Optional follow-up compression for portal upload limits",
    ],
  },
  {
    slug: "how-to-extract-selected-pdf-pages",
    title: "How to Extract Selected Pages from a PDF | PDFToolkit",
    h1: "How to Extract Selected PDF Pages",
    metaDescription:
      "Save specific pages from a PDF into a new standalone PDF file using browser-based page extraction.",
    primaryKeyword: "how to extract pages from pdf",
    targetToolIds: ["extract-pdf-pages", "split-pdf"],
    status: "planned",
    outline: [
      "Difference between Extract PDF Pages and Split PDF",
      "Selecting individual pages or page ranges visually",
      "Preserving original vector text and links in the extracted file",
    ],
  },
  {
    slug: "how-to-password-protect-a-pdf",
    title: "How to Password Protect a PDF with AES-256 | PDFToolkit",
    h1: "How to Password Protect a PDF",
    metaDescription:
      "Encrypt sensitive PDF files locally in your browser with AES-256 password protection.",
    primaryKeyword: "how to password protect a pdf",
    targetToolIds: ["protect-pdf", "unlock-pdf"],
    status: "planned",
    outline: [
      "When to password protect a PDF document",
      "Choosing a strong password and optional permission controls",
      "Why client-side AES-256 encryption keeps your password private",
    ],
  },
  {
    slug: "how-to-remove-unwanted-pdf-pages",
    title: "How to Remove Unwanted Pages from a PDF | PDFToolkit",
    h1: "How to Remove Unwanted PDF Pages",
    metaDescription:
      "Delete blank or unnecessary pages from a PDF document cleanly without re-creating the file.",
    primaryKeyword: "how to remove pages from pdf",
    targetToolIds: ["remove-pdf-pages", "organize-pdf"],
    status: "planned",
    outline: [
      "Spotting blank or extra pages with thumbnail previews",
      "Removing single pages or ranges safely",
      "Reordering remaining pages when needed",
    ],
  },
  {
    slug: "how-to-convert-pdf-pages-into-high-resolution-images",
    title: "How to Convert PDF Pages into High-Resolution Images | PDFToolkit",
    h1: "How to Convert PDF Pages into High-Resolution Images",
    metaDescription:
      "Export PDF pages as crisp JPG or lossless PNG images at up to 300 DPI directly in your browser.",
    primaryKeyword: "convert pdf to high resolution image",
    targetToolIds: ["pdf-to-png", "pdf-to-jpg"],
    status: "planned",
    outline: [
      "JPG vs PNG: choosing the right format for text vs photos",
      "Selecting 150 DPI vs 300 DPI within browser pixel budgets",
      "Downloading individual pages or a ZIP archive",
    ],
  },
  {
    slug: "how-to-prepare-pdf-documents-for-job-applications",
    title: "How to Prepare PDF Documents for Online Job Applications | PDFToolkit",
    h1: "How to Prepare PDF Documents for Online Job Applications",
    metaDescription:
      "Combine, reorder, and compress resumes and certificates to meet strict online application upload rules.",
    primaryKeyword: "prepare pdf for job application",
    targetToolIds: ["merge-pdf", "compress-pdf", "jpg-to-pdf"],
    status: "planned",
    outline: [
      "Converting scanned JPG certificates into PDF",
      "Merging resume and supporting documents in the right order",
      "Compressing the final PDF to 200 KB or 500 KB portal limits",
    ],
  },
  {
    slug: "how-to-reduce-scanned-pdf-file-size",
    title: "How to Reduce Scanned PDF File Size | PDFToolkit",
    h1: "How to Reduce Scanned PDF File Size",
    metaDescription:
      "Understand why scanned PDFs are large and how to shrink them cleanly using browser-based compression.",
    primaryKeyword: "reduce scanned pdf file size",
    targetToolIds: ["compress-pdf", "remove-pdf-pages"],
    status: "planned",
    outline: [
      "Why scanned PDFs are larger than native text PDFs",
      "Removing unnecessary pages before compressing",
      "Using Maximum Compression or KB target presets",
    ],
  },
];

export function getPublishedGuides(): readonly SeoGuideOutline[] {
  return SEO_GUIDE_STRUCTURE.filter((g) => g.status === "published");
}
