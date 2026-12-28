import { STUDIO_GUIDANCE } from "./studio-content";
import {
  DOMAIN_CONFIG,
  GLOBAL_PROCESSING_LIMITS,
  formatDecimalBytes,
} from "@pdftoolkit/config";
import {
  STUDIO_TOOLS,
  TOOL_REGISTRY,
  isToolEnabledForRelease,
} from "@pdftoolkit/tool-registry";
import type { ToolFaqItem, ToolSeoRegistryEntry } from "@pdftoolkit/types";

export interface VerifiedToolSeoContent {
  readonly h1: string;
  readonly primaryKeyword: string;
  readonly secondaryKeywords: readonly string[];
  readonly longTailKeywords: readonly string[];
  readonly shortDescription: string;
  readonly steps: readonly string[];
  readonly settingsInfo: readonly string[];
  readonly useCases: readonly string[];
  readonly outputQualityInfo: string;
  readonly limitationsInfo: string;
  readonly securityPrivacyInfo: string;
  readonly benefits: readonly string[];
  readonly faqs: readonly ToolFaqItem[];
}

export const LAST_MEANINGFUL_SEO_UPDATE = "2026-12-13";

export const VERIFIED_TOOL_SEO_CONTENT: Record<string, VerifiedToolSeoContent> =
  {
    ...Object.fromEntries(
      STUDIO_TOOLS.map((spec) => {
        const guidance = STUDIO_GUIDANCE[spec.id]!;
        const report =
          spec.id.includes("checker") || spec.id.includes("counter");
        return [
          spec.id,
          {
            h1: spec.id === "sign-pdf" ? "Sign PDF Online" : spec.name,
            primaryKeyword: spec.keyword,
            secondaryKeywords: [spec.title],
            longTailKeywords: [spec.question],
            shortDescription: spec.description,
            steps: [
              "Open the private workspace and choose your file.",
              spec.step,
              report
                ? "Check the results and clear your file when finished."
                : "Review the preview and create your file. Download when ready.",
            ],
            settingsInfo: [spec.step],
            useCases: [guidance.example],
            outputQualityInfo: spec.answer,
            limitationsInfo: guidance.problem,
            securityPrivacyInfo:
              "This tool processes files in your browser without uploading them. Clearing files or closing the workspace releases the working copies for browser cleanup. Downloads remain on your device.",
            benefits: ["Local processing", "No account required"],
            faqs: [
              { question: spec.question, answer: spec.answer },
              ...guidance.faqs,
            ],
          } satisfies VerifiedToolSeoContent,
        ];
      }),
    ),
    "merge-pdf": {
      h1: "Merge PDF Files Online",
      primaryKeyword: "merge pdf",
      secondaryKeywords: [
        "merge pdf online",
        "merge pdf free",
        "combine pdf files",
      ],
      longTailKeywords: [
        "combine multiple pdf files into one",
        "join pdf files online",
        "merge two pdf files",
        "combine pdf pages",
        "pdf merger online free",
        "merge pdf without registration",
        "merge pdf on mobile",
      ],
      shortDescription:
        "Combine multiple PDF files into one ordered document in seconds without registration or watermarks.",
      steps: [
        "Select two or more PDF files from your device or drag them into the merge workspace.",
        "Drag and drop files into the exact order you want, or pick specific page ranges per file.",
        "Click Merge PDF and download your combined document immediately.",
      ],
      settingsInfo: [
        "Reorder PDF files visually by dragging or using keyboard move buttons.",
        "Choose custom page ranges from individual documents before combining.",
        "Set a custom output filename for your merged PDF.",
        "Preserves existing page dimensions, vector text, and embedded links where supported.",
      ],
      useCases: [
        "Combine a resume, cover letter, and scanned certificates into one application PDF.",
        "Merge monthly invoices, receipts, and expense reports into a single accounting file.",
        "Join separate chapters, lecture notes, or handouts into one study packet.",
        "Organize signed contract pages and appendices into one shareable document.",
      ],
      outputQualityInfo:
        "Merging copies pages structurally into a new PDF container using pdf-lib without converting vector text to raster images, preserving original clarity and fonts.",
      limitationsInfo: `Supports PDF inputs up to ${formatDecimalBytes(GLOBAL_PROCESSING_LIMITS.maxPdfFileSizeBytes)} and ${GLOBAL_PROCESSING_LIMITS.maxPdfPagesPerFile} pages per file on desktop (${GLOBAL_PROCESSING_LIMITS.maxFilesPerBatch} files, ${formatDecimalBytes(GLOBAL_PROCESSING_LIMITS.maxBatchSizeBytes)} batch, and ${GLOBAL_PROCESSING_LIMITS.maxCombinedPdfPages} combined pages max; stricter limits apply on mobile). Password-protected PDFs require unlocking with the authorized password before merging. Editing or combining signed PDFs invalidates prior cryptographic signatures.`,
      securityPrivacyInfo:
        "All file selection and PDF merging happen locally in your browser inside an ad-free isolated workspace. No documents are uploaded to external servers.",
      benefits: [
        "Free to use with no watermarks",
        "No registration or account needed",
        "Mobile-friendly file reordering",
        "Local browser processing for privacy",
      ],
      faqs: [
        {
          question: "How do I merge multiple PDF files online?",
          answer:
            "Open the Merge PDF workspace, select two or more PDF documents, drag them into the order you want, and click Merge PDF to download the combined file.",
        },
        {
          question: "Is merging PDF files free and without watermarks?",
          answer:
            "Yes. You can combine PDF files for free with no registration, no file count paywalls, and no added watermarks.",
        },
        {
          question: "How many PDF files can I combine at once?",
          answer: `Desktop limits support up to ${GLOBAL_PROCESSING_LIMITS.maxFilesPerBatch} PDF files, ${formatDecimalBytes(GLOBAL_PROCESSING_LIMITS.maxPdfFileSizeBytes)} and ${GLOBAL_PROCESSING_LIMITS.maxPdfPagesPerFile} pages per file, ${formatDecimalBytes(GLOBAL_PROCESSING_LIMITS.maxBatchSizeBytes)} total, and up to ${GLOBAL_PROCESSING_LIMITS.maxCombinedPdfPages} combined pages. Mobile devices use conservative limits to prevent browser memory crashes.`,
        },
        {
          question:
            "Can I change the order or select specific pages from each PDF?",
          answer:
            "Yes. Drag files into your preferred sequence or use the move controls, and optionally specify page ranges to include from each document.",
        },
        {
          question: "Does merging PDFs reduce text or image quality?",
          answer:
            "No. Pages are copied structurally with their original vector text, fonts, and embedded image resolution intact.",
        },
        {
          question: "Can I combine PDFs on a phone?",
          answer:
            "Yes. Select PDFs from your phone’s file picker and use the move buttons to order them before merging. Mobile limits are lower to account for browser memory.",
        },
        {
          question: "Can I merge password-protected PDFs?",
          answer:
            "You need the authorized password for each protected file. If a file cannot be opened in Merge PDF, open an authorized copy with Unlock PDF and add that copy to the batch.",
        },
      ],
    },
    "split-pdf": {
      h1: "Split PDF Files Online",
      primaryKeyword: "split pdf online",
      secondaryKeywords: [
        "split pdf online",
        "split pdf free",
        "separate pdf pages",
      ],
      longTailKeywords: [
        "divide pdf file",
        "split pdf into multiple files",
        "split pdf by page range",
        "split pdf into individual pages",
        "pdf splitter online",
        "separate pages from pdf",
      ],
      shortDescription:
        "Split a PDF into separate files or custom page ranges. Pick the pages you need and download them free online.",
      steps: [
        "Select a PDF file from your device inside the isolated Split PDF workspace.",
        "Choose a split mode: custom page ranges (such as 1-3, 4-6), split every N pages, or every page as a separate PDF.",
        "Click Split PDF and download individual PDFs or a single bundled ZIP file.",
      ],
      settingsInfo: [
        "Enter custom page ranges like 1-4, 5-8, or individual pages.",
        "Split a long PDF automatically at fixed page intervals.",
        "Export every single page as its own standalone PDF document.",
        "Download multiple output PDFs together in one ZIP archive.",
      ],
      useCases: [
        "Separate a multi-invoice PDF export into individual billing documents.",
        "Divide a large manual, textbook, or report into smaller chapter files.",
        "Split scanned multi-document packets back into separate records.",
        "Stay under page or upload limits by breaking a long PDF into smaller parts.",
      ],
      outputQualityInfo:
        "Each generated PDF preserves the original vector text, fonts, page dimensions, and image quality from the source document.",
      limitationsInfo: `Supports 1 PDF file at a time up to ${formatDecimalBytes(GLOBAL_PROCESSING_LIMITS.maxPdfFileSizeBytes)} and ${GLOBAL_PROCESSING_LIMITS.maxPdfPagesPerFile} pages on desktop (lower limits apply automatically on mobile). Encrypted PDFs require the authorized document password before splitting.`,
      securityPrivacyInfo:
        "Splitting runs completely in your browser using pdf-lib and PDF.js inside the ad-free workspace. Your document never leaves your device.",
      benefits: [
        "Custom ranges and every-page splitting",
        "One-click ZIP bundle for multi-file output",
        "Zero registration or watermarks",
        "Runs locally on desktop and mobile",
      ],
      faqs: [
        {
          question:
            "Can I split a PDF into individual pages and download them all at once?",
          answer:
            "Yes. Choose the every-page split option and PDFToolkit packages all separated PDFs into a single ZIP archive for easy download.",
        },
        {
          question: "How do I split a PDF by custom page ranges?",
          answer:
            "Select custom range mode and enter ranges such as 1-3, 4-7, or single pages like 10 to generate a separate PDF for each range.",
        },
        {
          question: "When should I split a PDF or extract pages?",
          answer:
            "Use Split PDF to create a set of separate files, for example one per chapter. Use Extract PDF Pages to collect a selection, such as pages 2, 5, and 8, in one new file.",
        },
        {
          question: "Does splitting a PDF reduce quality?",
          answer:
            "No. Split PDF copies pages structurally without rasterizing text or recompressing embedded images.",
        },
        {
          question: "Can I split a password-protected PDF?",
          answer:
            "Yes, if you enter the authorized open password when prompted in the workspace. Unauthorized password bypassing is not supported.",
        },
      ],
    },
    "compress-pdf": {
      h1: "Compress PDF Online",
      primaryKeyword: "compress pdf",
      secondaryKeywords: [
        "compress pdf online",
        "compress pdf free",
        "reduce pdf file size",
      ],
      longTailKeywords: [
        "make pdf smaller",
        "pdf size reducer",
        "pdf file compressor",
        "shrink pdf online",
        "compress large pdf files",
        "compress pdf for email",
        "compress pdf for online application",
      ],
      shortDescription:
        "Make your PDF smaller while keeping it clear and readable. Choose a quality preset or set a custom KB or MB target size.",
      steps: [
        "Select up to 5 PDF files in the Compress PDF workspace.",
        "Pick Recommended, Maximum Quality, or Maximum Compression—or enter a custom KB or MB target size.",
        "Click Compress PDF, review the before-and-after size savings, and download your file.",
      ],
      settingsInfo: [
        "Choose Recommended, Maximum Quality, or Maximum Compression presets.",
        "Enter a custom KB or MB target size (such as 100 KB, 200 KB, or 1 MB).",
        "Adjust image DPI and quality controls for scanned or photo-heavy PDFs.",
        "Review original size, compressed size, and reduction percentage before downloading.",
      ],
      useCases: [
        "Reduce scanned certificates, forms, and resumes to fit 100 KB, 200 KB, or 500 KB upload limits.",
        "Shrink multi-page PDF reports and brochures for email attachments.",
        "Optimize large documents for faster sharing over messaging apps and slow connections.",
        "Trim redundant streams and metadata from exported office documents.",
      ],
      outputQualityInfo:
        "QPDF WebAssembly structural compression and stream optimization preserve crisp vector text. For image-heavy or scanned PDFs, target-size optimization may downsample embedded images to approach smaller KB limits while reporting honestly if an exact target cannot be reached.",
      limitationsInfo: `Desktop limits allow up to 5 PDFs per batch (${formatDecimalBytes(GLOBAL_PROCESSING_LIMITS.maxPdfFileSizeBytes)} per file, ${formatDecimalBytes(GLOBAL_PROCESSING_LIMITS.maxBatchSizeBytes)} total, 200 combined pages). Custom targets range from 10 KB to 20 MB and are best-effort goals—already-compressed text-only PDFs or high-page-count scans may not reach extreme low-KB limits without splitting pages first.`,
      securityPrivacyInfo:
        "Compression executes locally inside your browser using QPDF WebAssembly and Web Workers. Sensitive resumes, IDs, and financial documents stay on your device.",
      benefits: [
        "Presets plus custom KB/MB target sizing",
        "QPDF WebAssembly local compression",
        "Clear before-and-after size breakdown",
        "Free with no watermarks or sign-up",
      ],
      faqs: [
        {
          question:
            "Can I compress a PDF to an exact size like 100 KB or 200 KB?",
          answer:
            "You can pick quick presets from 50 KB to 5 MB or enter any custom KB/MB target between 10 KB and 20 MB. Target sizes are best-effort goals; if a file cannot reach the exact limit cleanly, PDFToolkit gives you the closest valid compressed PDF and shows a clear notice.",
        },
        {
          question: "Will compressing a PDF make my text blurry?",
          answer:
            "Recommended and Maximum Quality modes preserve sharp vector text and fonts. Only embedded raster images are downsampled when aggressive size reduction is required.",
        },
        {
          question: "Are my PDFs uploaded to a server for compression?",
          answer:
            "No. Compression runs inside your browser using WebAssembly (QPDF) and dedicated Web Workers with zero permanent server storage.",
        },
        {
          question:
            "What should I do if my PDF is still larger than the portal limit?",
          answer:
            "Try Maximum Compression, remove unnecessary blank or appendix pages with Remove PDF Pages, or split a large packet into smaller documents with Split PDF.",
        },
      ],
    },
    "pdf-to-jpg": {
      h1: "Convert PDF to JPG",
      primaryKeyword: "pdf to jpg",
      secondaryKeywords: [
        "pdf to jpg online",
        "pdf to jpg free",
        "pdf to jpeg",
      ],
      longTailKeywords: [
        "convert pdf to image",
        "pdf pages to jpg",
        "pdf to high quality jpg",
        "convert pdf to photo",
        "pdf image converter",
        "save pdf as jpg",
      ],
      shortDescription:
        "Convert every PDF page into a high-quality JPG image. Adjust resolution, quality, and page range free online.",
      steps: [
        "Select a PDF file inside the PDF to JPG workspace.",
        "Choose DPI resolution (72–300 DPI), JPG quality (10–100%), and all pages or a custom range.",
        "Click Convert to JPG and save a single JPG or a ZIP archive of all rendered pages.",
      ],
      settingsInfo: [
        "Select resolution from 72 DPI up to 300 DPI.",
        "Fine-tune JPG compression quality between 10% and 100%.",
        "Export every page or specify exact pages/ranges.",
        "Download single images directly or all pages in a ZIP file.",
      ],
      useCases: [
        "Share PDF certificates, flyers, or slides as standard JPG photos.",
        "Embed document pages into websites, social posts, or slide decks.",
        "Upload PDF pages to portals that only accept JPG/JPEG image files.",
        "Preview multi-page brochures as lightweight gallery images.",
      ],
      outputQualityInfo:
        "Pages are rendered sequentially using PDF.js with configurable DPI and JPG quality (defaulting to 150 DPI and 85% quality) while enforcing pixel budgets to prevent browser memory crashes.",
      limitationsInfo: `Supports 1 PDF up to ${formatDecimalBytes(GLOBAL_PROCESSING_LIMITS.maxPdfFileSizeBytes)} on desktop (with device-aware page export limits and pixel caps per page). Very dense vector or text-heavy pages may look sharper when exported as lossless PNG using PDF to PNG.`,
      securityPrivacyInfo:
        "All PDF page rendering runs locally in your browser. No document pages are uploaded to external image rendering servers.",
      benefits: [
        "Adjustable DPI up to 300 DPI",
        "Single-page or full-PDF ZIP export",
        "Memory-safe sequential rendering",
        "Free with no watermarks",
      ],
      faqs: [
        {
          question: "How do I convert a PDF to JPG without losing readability?",
          answer:
            "Increase the resolution setting to 200 or 300 DPI and keep JPG quality at 85%–95% in the PDF to JPG workspace.",
        },
        {
          question: "Can I convert only specific pages of a PDF to JPG?",
          answer:
            "Yes. Enter the specific page numbers or range you want before converting, or export every page at once.",
        },
        {
          question: "How are multiple JPG pages downloaded?",
          answer:
            "When converting a single page, you download a `.jpg` file directly. When converting multiple pages, PDFToolkit bundles them into a single `.zip` file.",
        },
        {
          question: "Should I use PDF to JPG or PDF to PNG?",
          answer:
            "Use JPG for smaller files on photo-heavy pages and presentations. Use PDF to PNG for lossless sharpness on thin text, tables, and diagrams.",
        },
      ],
    },
    "jpg-to-pdf": {
      h1: "Convert JPG to PDF",
      primaryKeyword: "jpg to pdf",
      secondaryKeywords: [
        "jpg to pdf online",
        "jpg to pdf free",
        "jpeg to pdf",
      ],
      longTailKeywords: [
        "image to pdf converter",
        "photo to pdf",
        "convert multiple images to pdf",
        "combine jpg into pdf",
        "convert photo to pdf on mobile",
        "picture to pdf converter",
      ],
      shortDescription:
        "Convert JPG and JPEG photos into one clean PDF. Set page order, size, orientation, and margins free online.",
      steps: [
        "Select one or more JPG/JPEG photos from your phone or computer.",
        "Drag images into your preferred page order and pick page size, orientation, and margins.",
        "Click Convert to PDF and download your finished PDF document.",
      ],
      settingsInfo: [
        "Reorder multiple JPG images before building the PDF.",
        "Choose page sizes: A3, A4, A5, Letter, Legal, or Fit-to-image.",
        "Select Portrait, Landscape, or Auto page orientation.",
        "Adjust page margins and preserve EXIF orientation automatically.",
      ],
      useCases: [
        "Combine mobile photos of receipts, forms, or handwritten notes into one PDF.",
        "Prepare scanned ID cards and certificates on standard A4 or Letter pages.",
        "Turn photo collections or product shots into a printable PDF catalog.",
        "Convert JPEG camera images into PDF for official portal uploads.",
      ],
      outputQualityInfo:
        "Compatible JPEG images are embedded cleanly into PDF pages with EXIF orientation respected and aspect ratios preserved without stretching.",
      limitationsInfo: `Desktop limits support up to ${GLOBAL_PROCESSING_LIMITS.maxFilesPerBatch} images per batch (${formatDecimalBytes(GLOBAL_PROCESSING_LIMITS.maxImageFileSizeBytes)} per image, ${formatDecimalBytes(GLOBAL_PROCESSING_LIMITS.maxBatchSizeBytes)} total, up to 20 MP per image; lower caps apply on mobile).`,
      securityPrivacyInfo:
        "Images are assembled into a PDF strictly inside your browser. Personal photos and scanned documents never leave your device.",
      benefits: [
        "Combines multiple JPGs in custom order",
        "Standard A4, Letter, and Fit-to-image sizes",
        "Works smoothly on mobile and desktop",
        "Zero upload, zero watermarks",
      ],
      faqs: [
        {
          question: "Can I combine multiple JPG photos into one PDF on mobile?",
          answer:
            "Yes. Select multiple JPG/JPEG photos from your mobile gallery, arrange their order, choose your page layout, and download the single PDF.",
        },
        {
          question: "Will my JPG images be cropped or stretched?",
          answer:
            "No. PDFToolkit preserves each photo's original aspect ratio and honors EXIF camera rotation automatically.",
        },
        {
          question: "Which page size should I pick for documents vs photos?",
          answer:
            "Choose A4 or Letter for printable documents and forms, or choose Fit-to-image so each PDF page matches the exact dimensions of the photo.",
        },
        {
          question: "How many JPG files can I convert at one time?",
          answer: `Desktop browsers support up to ${GLOBAL_PROCESSING_LIMITS.maxFilesPerBatch} images (${formatDecimalBytes(GLOBAL_PROCESSING_LIMITS.maxImageFileSizeBytes)} each, ${formatDecimalBytes(GLOBAL_PROCESSING_LIMITS.maxBatchSizeBytes)} batch total).`,
        },
      ],
    },
    "pdf-to-png": {
      h1: "Convert PDF to PNG",
      primaryKeyword: "pdf to png",
      secondaryKeywords: [
        "pdf to png online",
        "pdf to png free",
        "convert pdf to png image",
      ],
      longTailKeywords: [
        "pdf pages to png",
        "high resolution pdf to png",
        "save pdf as png",
      ],
      shortDescription:
        "Convert PDF pages into sharp, lossless PNG images at up to 300 DPI and download them free online.",
      steps: [
        "Select a PDF file inside the PDF to PNG workspace.",
        "Choose your target DPI (72–300 DPI) and select all pages or specific page ranges.",
        "Click Convert to PNG and save individual PNG files or a ZIP archive.",
      ],
      settingsInfo: [
        "Pick output resolution from 72 DPI up to 300 DPI.",
        "Convert every page or a custom page range.",
        "Lossless PNG encoding preserves crisp edges on text and line art.",
        "Bundles multi-page results into a convenient ZIP archive.",
      ],
      useCases: [
        "Export engineering drawings, charts, and text-heavy PDF pages without JPG artifacts.",
        "Create crisp UI or documentation screenshots from PDF manuals.",
        "Prepare high-resolution PNG graphics from PDF slide decks.",
        "Save individual certificate or diagram pages for design software.",
      ],
      outputQualityInfo:
        "Uses lossless PNG compression via PDF.js rendering, keeping small text, thin borders, and flat vector graphics sharp without compression halos.",
      limitationsInfo: `Supports 1 PDF up to ${formatDecimalBytes(GLOBAL_PROCESSING_LIMITS.maxPdfFileSizeBytes)} on desktop with safe browser pixel-budget caps. Lossless PNG files are typically larger than JPGs on photo-heavy pages.`,
      securityPrivacyInfo:
        "PDF rendering and PNG encoding execute locally in your browser inside the ad-free workspace.",
      benefits: [
        "Lossless PNG sharpness for text and graphics",
        "Up to 300 DPI export resolution",
        "Single page or ZIP multi-page download",
        "No registration or watermarks",
      ],
      faqs: [
        {
          question: "Why convert PDF to PNG instead of JPG?",
          answer:
            "PNG is lossless, so text, tables, diagrams, and sharp lines stay completely free of compression blur or artifacts.",
        },
        {
          question: "Can I export high-resolution 300 DPI PNG images?",
          answer:
            "Yes. Choose 300 DPI in the resolution selector, subject to safe browser pixel limits per page.",
        },
        {
          question: "Can I extract only selected pages as PNG?",
          answer:
            "Yes. Enter a custom page range (such as 1-3, 5) to export only the pages you need.",
        },
        {
          question: "Does PDF to PNG work without uploading my file?",
          answer:
            "Yes. All rendering happens locally on your device inside your browser.",
        },
      ],
    },
    "png-to-pdf": {
      h1: "Convert PNG to PDF",
      primaryKeyword: "png to pdf",
      secondaryKeywords: [
        "png to pdf online",
        "png to pdf free",
        "convert png images to pdf",
      ],
      longTailKeywords: [
        "combine png files into pdf",
        "multiple png to pdf",
        "png image to pdf converter",
      ],
      shortDescription:
        "Combine PNG images and screenshots into a single ordered PDF with custom page sizes and margins.",
      steps: [
        "Select one or more PNG images inside the PNG to PDF workspace.",
        "Arrange your PNG files in order and choose page size, orientation, and margins.",
        "Click Convert to PDF and download your clean PDF document.",
      ],
      settingsInfo: [
        "Drag and drop PNG files into the desired sequence.",
        "Choose A3, A4, A5, Letter, Legal, or Fit-to-image sizing.",
        "Select Portrait, Landscape, or Auto page orientation.",
        "Preserves lossless PNG crispness and alpha transparency.",
      ],
      useCases: [
        "Compile app or web screenshots into a single shareable PDF report.",
        "Combine exported design mockups, charts, or wireframes for review.",
        "Turn scanned PNG pages into a standard A4 or Letter PDF document.",
        "Create printable handouts from lossless PNG diagrams.",
      ],
      outputQualityInfo:
        "PNG images are embedded losslessly with alpha transparency preserved, avoiding JPEG re-encoding blur around text and UI lines.",
      limitationsInfo: `Desktop limits support up to ${GLOBAL_PROCESSING_LIMITS.maxFilesPerBatch} PNGs per batch (${formatDecimalBytes(GLOBAL_PROCESSING_LIMITS.maxImageFileSizeBytes)} per file, ${formatDecimalBytes(GLOBAL_PROCESSING_LIMITS.maxBatchSizeBytes)} total, up to 20 MP per image).`,
      securityPrivacyInfo:
        "Your PNG screenshots and graphics are converted locally in your browser without server uploads.",
      benefits: [
        "Preserves lossless PNG clarity and alpha",
        "Multi-image ordering before export",
        "Standard print page sizes and margins",
        "Free with no watermarks",
      ],
      faqs: [
        {
          question: "Are transparent PNG backgrounds preserved in the PDF?",
          answer:
            "Yes. PNG transparency is preserved cleanly when embedded into PDF pages.",
        },
        {
          question: "Can I combine multiple PNG screenshots into one PDF?",
          answer:
            "Yes. Select multiple PNG files, reorder them in the workspace, and export them together as a single PDF.",
        },
        {
          question: "Will converting PNG to PDF blur text in screenshots?",
          answer:
            "No. PNGs are embedded losslessly so sharp screenshot text remains crisp.",
        },
        {
          question: "Can I mix different PNG dimensions in one PDF?",
          answer:
            "Yes. Pick Fit-to-image to preserve each image's native page proportions, or pick A4/Letter to standardize all pages.",
        },
      ],
    },
    "rotate-pdf": {
      h1: "Rotate PDF Pages Online",
      primaryKeyword: "rotate pdf",
      secondaryKeywords: [
        "rotate pdf online",
        "rotate pdf free",
        "rotate pdf pages",
      ],
      longTailKeywords: [
        "change pdf orientation",
        "rotate pdf 90 degrees",
        "rotate pdf 180 degrees",
        "rotate and save pdf permanently",
      ],
      shortDescription:
        "Rotate one page or the whole PDF by 90°, 180°, or 270° and save the new orientation permanently.",
      steps: [
        "Select a PDF file inside the Rotate PDF workspace.",
        "Rotate all pages together or rotate individual page thumbnails by 90°, 180°, or 270°.",
        "Click Rotate PDF and save your permanently oriented document.",
      ],
      settingsInfo: [
        "Rotate all pages simultaneously or adjust individual pages independently.",
        "Preview live page thumbnails before saving.",
        "Turn pages 90° clockwise, 90° counter-clockwise, or 180°.",
      ],
      useCases: [
        "Fix scanned contracts or certificates saved sideways or upside down.",
        "Standardize mixed portrait and landscape pages in a combined report.",
        "Correct mobile scan orientations before sharing or printing.",
        "Prepare wide spreadsheets or diagrams exported to PDF.",
      ],
      outputQualityInfo:
        "Rotation updates PDF page rotation metadata structurally without re-rendering pages, preserving 100% of original text and image sharpness.",
      limitationsInfo: `Supports PDF files up to ${formatDecimalBytes(GLOBAL_PROCESSING_LIMITS.maxPdfFileSizeBytes)} and ${GLOBAL_PROCESSING_LIMITS.maxPdfPagesPerFile} pages per file on desktop. Encrypted PDFs require entering the authorized password first.`,
      securityPrivacyInfo:
        "Thumbnail previews and page rotations run strictly on your device in your browser workspace.",
      benefits: [
        "Rotate single pages or entire PDFs",
        "Saves orientation permanently",
        "Zero quality loss",
        "Free, private, and mobile-ready",
      ],
      faqs: [
        {
          question: "Is the new page rotation saved permanently?",
          answer:
            "Yes. When you download the rotated PDF, the updated page orientation is written into the PDF so every PDF viewer displays it upright.",
        },
        {
          question:
            "Can I rotate just one sideways page without rotating the rest?",
          answer:
            "Yes. Click the rotation control on any individual page thumbnail or apply a global rotation to all pages at once.",
        },
        {
          question: "Can I rotate a PDF page by 90 or 180 degrees?",
          answer:
            "Yes. Use a quarter turn to fix a sideways page or a half turn to fix an upside-down page. Preview the orientation and save the new PDF.",
        },
        {
          question: "Does rotating a PDF reduce resolution or file quality?",
          answer:
            "No. Rotating updates page orientation metadata without touching text streams or recompressing embedded images.",
        },
        {
          question: "Can I rotate a password-protected PDF?",
          answer:
            "Yes, as long as you provide the authorized password when prompted in the workspace.",
        },
      ],
    },
    "remove-pdf-pages": {
      h1: "Remove Pages from PDF",
      primaryKeyword: "delete pages from pdf",
      secondaryKeywords: [
        "remove pdf pages",
        "delete pdf pages online",
        "remove unwanted pdf pages",
      ],
      longTailKeywords: [
        "remove blank pages from pdf",
        "delete selected pdf pages",
        "remove pages from pdf online free",
      ],
      shortDescription:
        "Remove unwanted pages from a PDF. Select pages visually or by range, delete them, and download in seconds.",
      steps: [
        "Select a PDF document inside the Remove PDF Pages workspace.",
        "Click page thumbnails or enter page numbers/ranges (such as 2, 5-7) to mark pages for deletion.",
        "Click Remove pages and download your clean updated PDF.",
      ],
      settingsInfo: [
        "Select unwanted pages visually via page thumbnails.",
        "Enter comma-separated pages or ranges to delete quickly.",
        "Preview exactly which pages remain before saving.",
      ],
      useCases: [
        "Delete accidental blank pages from scanned PDF documents.",
        "Remove internal cover sheets or confidential pages before sharing externally.",
        "Trim multi-page receipts or statements down to essential pages.",
        "Clean up exported reports with extra trailing pages.",
      ],
      outputQualityInfo:
        "Kept pages are copied structurally without re-rendering or compression, preserving original text, hyperlinks, and image detail.",
      limitationsInfo: `Supports 1 PDF up to ${formatDecimalBytes(GLOBAL_PROCESSING_LIMITS.maxPdfFileSizeBytes)} and ${GLOBAL_PROCESSING_LIMITS.maxPdfPagesPerFile} pages on desktop. At least one page must remain in the final PDF.`,
      securityPrivacyInfo:
        "Page deletion runs locally inside your browser. Sensitive pages you remove are never transmitted to any server.",
      benefits: [
        "Visual thumbnail selection",
        "Fast page-range deletion",
        "Preserves quality of kept pages",
        "Zero server upload or registration",
      ],
      faqs: [
        {
          question: "How do I remove a single page from a PDF?",
          answer:
            "Open Remove PDF Pages, choose your PDF, select the thumbnail of the page you want to delete, then remove it and download the new PDF. At least one page must remain.",
        },
        {
          question:
            "Can I delete multiple non-consecutive pages from a PDF at once?",
          answer:
            "Yes. Select any mix of thumbnails or enter ranges like 1, 4-6, 9 to remove all unwanted pages in one step.",
        },
        {
          question: "Does deleting pages modify my original PDF file?",
          answer:
            "No. Your original file on disk stays untouched, and you download a new PDF copy with the selected pages removed.",
        },
        {
          question: "Can I remove blank pages from a scanned PDF?",
          answer:
            "Yes. Page thumbnails let you spot blank pages visually and select them for deletion before saving.",
        },
        {
          question:
            "Can I delete PDF pages on Android or iPhone without Adobe Acrobat?",
          answer:
            "Use Remove PDF Pages in your phone’s browser. Pick the document from your files and select the pages to delete. The tool copies the pages you keep without converting them to images.",
        },
        {
          question: "Is there any watermark on the edited PDF?",
          answer: "No. PDFToolkit never adds watermarks to downloaded files.",
        },
      ],
    },
    "extract-pdf-pages": {
      h1: "Extract Pages from PDF",
      primaryKeyword: "extract pdf pages",
      secondaryKeywords: [
        "extract pdf pages online",
        "save selected pdf pages",
        "extract single page from pdf",
      ],
      longTailKeywords: [
        "create pdf from selected pages",
        "extract multiple pdf pages",
        "extract pages from pdf without registration",
      ],
      shortDescription:
        "Pick the pages you need from any PDF and save them as a new PDF file or separate files free online.",
      steps: [
        "Select a PDF file inside the Extract PDF Pages workspace.",
        "Click the page thumbnails or enter page numbers/ranges you want to keep.",
        "Click Extract pages and download your new standalone PDF or ZIP bundle.",
      ],
      settingsInfo: [
        "Select pages visually via thumbnails or enter custom ranges.",
        "Save selected pages together into one new PDF or as separate files.",
        "Preview selected page count before exporting.",
      ],
      useCases: [
        "Save a single signed signature page or receipt from a large contract packet.",
        "Extract one chapter or assignment sheet from a textbook PDF.",
        "Share only relevant financial pages without exposing the entire statement.",
        "Pull key slides from a presentation PDF into a compact handout.",
      ],
      outputQualityInfo:
        "Extracted pages keep 100% of their original vector text, fonts, page sizing, and embedded image quality.",
      limitationsInfo: `Supports 1 PDF up to ${formatDecimalBytes(GLOBAL_PROCESSING_LIMITS.maxPdfFileSizeBytes)} and ${GLOBAL_PROCESSING_LIMITS.maxPdfPagesPerFile} pages on desktop. Protected PDFs must be unlocked with the authorized password first.`,
      securityPrivacyInfo:
        "Page extraction executes locally in your browser workspace without uploading documents to external servers.",
      benefits: [
        "Single-PDF or separate-file ZIP output",
        "Visual thumbnail picker + range input",
        "Original page quality preserved",
        "Free with no account required",
      ],
      faqs: [
        {
          question: "How is Extract PDF Pages different from Split PDF?",
          answer:
            "Extract PDF Pages lets you pick specific pages to save into a new PDF (or individual files), whereas Split PDF focuses on dividing an entire document into multiple parts or intervals.",
        },
        {
          question: "Can I extract just one page from a multi-page PDF?",
          answer:
            "Yes. Click that single page thumbnail or enter its page number and download it as a clean 1-page PDF.",
        },
        {
          question: "Does extracting pages affect my original file?",
          answer:
            "No. PDFToolkit creates a brand-new PDF from your selected pages while leaving your source file untouched.",
        },
        {
          question: "Are fonts and text searchability preserved?",
          answer:
            "Yes. Pages are copied structurally with selectable text and original formatting intact.",
        },
      ],
    },
    "organize-pdf": {
      h1: "Organize PDF Pages",
      primaryKeyword: "organize pdf pages",
      secondaryKeywords: [
        "organize pdf online",
        "reorder pdf pages",
        "sort pdf pages",
      ],
      longTailKeywords: [
        "change pdf page order",
        "move pdf pages",
        "pdf page organizer",
        "reorder and rotate pdf pages",
      ],
      shortDescription:
        "Sort, move, rotate, duplicate, and arrange PDF pages by drag and drop, then download the updated file.",
      steps: [
        "Select a PDF document inside the Organize PDF workspace.",
        "Drag and drop page thumbnails (or use keyboard/button controls) to reorder, rotate, duplicate, or remove pages.",
        "Click Save PDF and download your newly arranged document.",
      ],
      settingsInfo: [
        "Reorder pages smoothly via drag-and-drop or move controls.",
        "Rotate individual pages 90°, 180°, or 270° while organizing.",
        "Duplicate key pages or delete extras in the same pass.",
        "Live thumbnail previews for accurate visual sorting.",
      ],
      useCases: [
        "Fix out-of-order scanned application pages before submission.",
        "Rearrange presentation slides or portfolio pages into a cleaner narrative.",
        "Combine page deletion, duplication, and rotation in one workflow.",
        "Re-sequence duplex-scanned documents quickly.",
      ],
      outputQualityInfo:
        "Pages are reassembled structurally using pdf-lib, preserving selectable text, links, and original image clarity.",
      limitationsInfo: `Supports 1 PDF up to ${formatDecimalBytes(GLOBAL_PROCESSING_LIMITS.maxPdfFileSizeBytes)} and ${GLOBAL_PROCESSING_LIMITS.maxPdfPagesPerFile} pages on desktop (conservative page limits apply on mobile for smooth thumbnail rendering).`,
      securityPrivacyInfo:
        "All thumbnail previews and structural page reordering run locally in your browser with zero server upload.",
      benefits: [
        "Reorder, rotate, duplicate, and delete in one view",
        "Accessible drag-and-drop and keyboard controls",
        "Preserves original text and image quality",
        "Free with no sign-up or watermarks",
      ],
      faqs: [
        {
          question: "Can I reorder and rotate pages at the same time?",
          answer:
            "Yes. Organize PDF lets you drag pages into a new order, rotate individual pages, duplicate pages, and remove extras before saving.",
        },
        {
          question: "Does Organize PDF work on mobile phones?",
          answer:
            "Yes. Both touch reordering and accessible page move buttons work on mobile and tablet browsers.",
        },
        {
          question: "Will rearranging pages blur my PDF text?",
          answer:
            "No. Pages are copied structurally without rasterizing vector text or recompressing images.",
        },
        {
          question: "Can I duplicate a page inside my PDF?",
          answer:
            "Yes. Each page card includes a duplicate control so you can repeat dividers, forms, or blank template pages.",
        },
      ],
    },
    "add-page-numbers": {
      h1: "Add Page Numbers to PDF",
      primaryKeyword: "add page numbers to pdf",
      secondaryKeywords: [
        "number pdf pages",
        "insert page numbers in pdf",
        "pdf page numbering online",
      ],
      longTailKeywords: [
        "add page numbers to pdf free",
        "number pdf pages header or footer",
        "add page numbers starting from custom number",
      ],
      shortDescription:
        "Number your PDF pages online for free. Choose header or footer position, style format, font size, and starting number.",
      steps: [
        "Select a PDF file inside the Add Page Numbers workspace.",
        "Choose position (top/bottom, left/center/right), format (1, Page 1, or Page 1 of N), font size, margin, and starting number.",
        "Click Add page numbers and download your numbered PDF.",
      ],
      settingsInfo: [
        "Place page numbers in header or footer (left, center, or right).",
        "Choose clean numbering formats: 1, Page 1, or Page 1 of N.",
        "Customize starting page number, font size, and edge margin.",
        "Optionally skip numbering on the cover/first page.",
      ],
      useCases: [
        "Add continuous page numbering after combining multiple PDFs with Merge PDF.",
        "Format legal filings, academic theses, and research papers before submission.",
        "Number multi-page employee handbooks, manuals, and catalogs for printing.",
        "Prepare clean board packets and proposals for review meetings.",
      ],
      outputQualityInfo:
        "Page numbers are rendered as crisp vector text directly onto each PDF page without altering existing text or images.",
      limitationsInfo: `Supports 1 PDF up to ${formatDecimalBytes(GLOBAL_PROCESSING_LIMITS.maxPdfFileSizeBytes)} and ${GLOBAL_PROCESSING_LIMITS.maxPdfPagesPerFile} pages on desktop. Ensure existing document headers or footers have enough margin space so numbers do not overlap content.`,
      securityPrivacyInfo:
        "Page numbering runs locally in your browser inside the ad-free workspace; documents stay on your device.",
      benefits: [
        "6 header/footer position options",
        "Multiple clean numbering styles",
        "Custom starting number and font sizing",
        "Crisp vector text with no watermark",
      ],
      faqs: [
        {
          question:
            "Can I start PDF page numbering from a number other than 1?",
          answer:
            "Yes. Set any custom starting number in the settings panel, and every subsequent page increments automatically.",
        },
        {
          question: "What page number formats are available?",
          answer:
            "You can format numbers as plain digits (1), labeled (Page 1), or with totals (Page 1 of 10), and choose header or footer placement.",
        },
        {
          question: "Can I adjust where the number sits near the page edge?",
          answer:
            "Yes. You can configure horizontal alignment (left, center, right), top or bottom placement, font size, and margin distance.",
        },
        {
          question: "Does adding page numbers change existing PDF text?",
          answer:
            "No. Existing pages stay intact and page numbers are stamped cleanly as vector text on top.",
        },
      ],
    },
    "unlock-pdf": {
      h1: "Unlock PDF Files",
      primaryKeyword: "unlock pdf",
      secondaryKeywords: [
        "remove pdf password",
        "unlock pdf online",
        "unlock pdf free",
      ],
      longTailKeywords: [
        "password remover pdf",
        "decrypt pdf online",
        "remove known password from pdf",
      ],
      shortDescription:
        "Remove the password from a PDF you own or have permission to use, then download the unlocked copy locally.",
      steps: [
        "Select the password-protected PDF file inside the Unlock PDF workspace.",
        "Enter the valid document password and confirm that you are authorized to unlock the file.",
        "Click Unlock PDF to decrypt locally in your browser and download the unlocked PDF.",
      ],
      settingsInfo: [
        "Decrypts standard password-protected PDFs when the authorized password is provided.",
        "Enforces a 5-attempt limit with a 60-second cooldown on wrong passwords.",
        "Verifies the output opens without a password before enabling download.",
      ],
      useCases: [
        "Remove the open password from your own bank statements, payslips, or tax records for archiving.",
        "Unlock authorized PDFs so you can merge, split, or compress them.",
        "Prepare an accessible copy of an internal report you own before printing.",
      ],
      outputQualityInfo:
        "Decryption removes password encryption wrappers via QPDF WebAssembly without re-rendering pages or altering text and graphics.",
      limitationsInfo: `Enter the authorized password if the PDF requires one to open. Certificate encryption and DRM are unsupported. Check XFA forms after editing. Supports files up to ${formatDecimalBytes(GLOBAL_PROCESSING_LIMITS.maxPdfFileSizeBytes)} on desktop.`,
      securityPrivacyInfo:
        "Decryption executes 100% locally in your browser using QPDF WebAssembly. Your PDF and password stay in short-lived browser memory only and are never sent to servers, analytics, or storage.",
      benefits: [
        "100% local QPDF WebAssembly decryption",
        "Zero server transmission of passwords",
        "Preserves original page fidelity",
        "Verifies unlocked output before download",
      ],
      faqs: [
        {
          question:
            "Can Unlock PDF remove an unknown password without knowing it?",
          answer:
            "No. PDFToolkit only removes password protection from PDFs when you supply the valid authorized password. It does not crack or bypass unknown passwords.",
        },
        {
          question: "Is my PDF password sent to a server?",
          answer:
            "Never. Decryption runs locally inside your browser using QPDF WebAssembly, and passwords are cleared from memory after processing.",
        },
        {
          question: "Why is there a 5-attempt limit on incorrect passwords?",
          answer:
            "The workspace enforces up to 5 incorrect password attempts followed by a 60-second cooldown as a standard safety control.",
        },
        {
          question: "Will unlocking a PDF preserve any digital signatures?",
          answer:
            "Removing encryption modifies the PDF structure and can invalidate existing cryptographic signatures or document certifications.",
        },
      ],
    },
    "protect-pdf": {
      h1: "Password Protect PDF",
      primaryKeyword: "protect pdf",
      secondaryKeywords: [
        "protect pdf online",
        "encrypt pdf online",
        "add password to pdf",
      ],
      longTailKeywords: [
        "secure pdf file",
        "lock pdf online",
        "pdf password protection free",
        "aes-256 pdf encryption in browser",
      ],
      shortDescription:
        "Lock your PDF with strong AES-256 password encryption in your browser to keep private documents safe before sharing.",
      steps: [
        "Select a PDF file inside the isolated Protect PDF workspace.",
        "Enter and confirm a strong password (8–64 characters) or use the built-in generator, and choose optional permissions.",
        "Click Protect PDF to encrypt locally with AES-256 and download your secured file.",
      ],
      settingsInfo: [
        "Applies AES-256 (PDF 2.0 / Revision 6) password encryption locally.",
        "Includes a built-in strong password generator.",
        "Supports optional permission restrictions for printing, copying, and modifying.",
        "Verifies the encrypted output with your password before download.",
      ],
      useCases: [
        "Lock tax documents, financial statements, and payroll files before emailing.",
        "Password-protect legal contracts, IDs, and medical records for client sharing.",
        "Restrict copying or editing on distributed PDF proposals and training guides.",
      ],
      outputQualityInfo:
        "AES-256 encryption secures the PDF container structurally without altering page dimensions, selectable text, or embedded images.",
      limitationsInfo: `Passwords must be 8–64 characters and no more than 127 UTF-8 bytes. We recommend at least 12 characters. Supported on PDFs up to ${formatDecimalBytes(GLOBAL_PROCESSING_LIMITS.maxPdfFileSizeBytes)} on desktop. Remember to save your password safely—PDFToolkit never stores passwords and cannot recover forgotten ones.`,
      securityPrivacyInfo:
        "Encryption runs completely in your browser via QPDF WebAssembly inside the ad-free workspace. Neither your PDF nor your password ever leaves your device.",
      benefits: [
        "AES-256 Revision 6 encryption",
        "Passwords stay strictly in browser memory",
        "Optional printing & copying permissions",
        "Free with no account or upload",
      ],
      faqs: [
        {
          question: "What encryption strength does Protect PDF use?",
          answer:
            "Protect PDF encrypts your document with AES-256 (PDF 2.0 / Revision 6) locally in your browser using QPDF WebAssembly.",
        },
        {
          question: "Can PDFToolkit recover my password if I lose it?",
          answer:
            "No. Because encryption runs locally in your browser and passwords are never saved or transmitted, keep a secure backup of your password.",
        },
        {
          question: "Does Protect PDF upload my document or password anywhere?",
          answer:
            "Never. Both the PDF file and your password stay in temporary browser memory inside the ad-free workspace and are cleared when you reset or close the tab.",
        },
        {
          question: "Can I also restrict printing or copying text?",
          answer:
            "Yes. Optional permission settings let you control printing, content copying, and document modification alongside the open password.",
        },
      ],
    },
    "compress-image": {
      h1: "Compress Images Online",
      primaryKeyword: "image compressor",
      secondaryKeywords: [
        "image compressor",
        "free online image compressor",
        "no upload image compressor",
        "reduce image size",
        "compress jpg png webp",
      ],
      longTailKeywords: [
        "compress image to 20kb",
        "compress image to 50kb",
        "compress image to 100kb",
        "reduce photo size in kb online free",
      ],
      shortDescription:
        "Free online image compressor with no server upload. Reduce JPG, JPEG, PNG and WebP file sizes in your browser using quality sliders or KB targets.",
      steps: [
        "Open the ad-free Compress Image workspace.",
        "Select up to 10 JPG, PNG, or WebP images from your device.",
        "Choose Recommended mode, Custom Quality (or PNG color reduction), or a Target File Size preset such as 20 KB, 50 KB, or 100 KB.",
        "Review the before-and-after size comparison and download your optimized image or ZIP bundle.",
      ],
      settingsInfo: [
        "Recommended mode balances file size reduction and visual clarity automatically.",
        "Custom Quality mode provides a 10–100% quality slider for JPG and WebP, and lossless optimization or color-palette reduction for PNG.",
        "Target File Size mode iteratively optimizes quality—and dimensions only when you enable it—toward 10 KB–2 MB targets.",
        "Supports batch compression with individual downloads or a single ZIP archive.",
      ],
      useCases: [
        "Shrinking passport photos, signatures, and ID scans to meet 20 KB, 50 KB, or 100 KB online application limits.",
        "Optimizing product photos, blog banners, and portfolio images for faster page loads.",
        "Reducing large camera photos before sharing over email or messaging apps.",
      ],
      outputQualityInfo:
        "Lossy JPG and WebP compression reduces file size by trading imperceptible detail, while PNG compression supports both lossless metadata stripping and indexed color-palette reduction. Exact target KB sizes depend on image dimensions and visual complexity.",
      limitationsInfo: `Supports JPG, JPEG, PNG, and WebP up to ${formatDecimalBytes(GLOBAL_PROCESSING_LIMITS.maxImageFileSizeBytes)} per file, 12,000 × 12,000 px, 40 MP, and 10 files per batch on desktop (lower caps apply on mobile). Animated WebP or APNG files export as static single-frame images.`,
      securityPrivacyInfo:
        "All image decoding, compression, and ZIP bundling run locally inside your browser using Canvas and Web Workers. Your images never leave your device.",
      benefits: [
        "Recommended, custom quality, and KB/MB target modes",
        "Honest PNG lossless and color-reduction controls",
        "Before-and-after preview and byte savings summary",
        "100% browser-based with zero watermarks",
      ],
      faqs: [
        {
          question: "How do I compress an image to 20 KB or 50 KB?",
          answer:
            "Choose Target File Size mode, click the 20 KB or 50 KB preset (or enter a custom KB value), and optionally enable dimension scaling if your photo has very high pixel resolution.",
        },
        {
          question: "Why can't every image reach 10 KB without resizing?",
          answer:
            "A high-resolution photo contains millions of pixels; even at low encoding quality it may exceed 10 KB unless dimensions are also reduced. If a target cannot be reached cleanly, PDFToolkit returns the closest achievable result.",
        },
        {
          question: "How does PNG compression differ from JPG compression?",
          answer:
            "PNG is natively lossless, so a standard JPEG quality slider does not apply. PDFToolkit lets you choose lossless metadata optimization or explicit color-palette reduction (16 to 256 colors) to shrink PNG files.",
        },
        {
          question: "Are my photos uploaded to a server?",
          answer:
            "No. Compression runs completely inside your browser workspace with no permanent storage or external uploads.",
        },
      ],
    },
    "resize-image": {
      h1: "Resize Images Online",
      primaryKeyword: "image resizer",
      secondaryKeywords: [
        "image resizer",
        "free image resizer",
        "image size changer",
        "resize photo online",
        "change image dimensions",
      ],
      longTailKeywords: [
        "resize image in pixels",
        "resize image by percentage",
        "resize image without cropping",
        "resize photo for application form",
      ],
      shortDescription:
        "Resize JPG, PNG and WebP images by pixels or percentage, or set a file size target in KB or MB. Processing stays in your browser.",
      steps: [
        "Open the Resize Image workspace and select one or more JPG, PNG, or WebP images.",
        "Choose Pixels, %, Fit or Fill for dimensions. For a file size limit, choose KB / MB and enter the maximum size per image.",
        "Choose your output format, click Resize Image, then check the result before downloading.",
      ],
      settingsInfo: [
        "Resize by exact pixel width/height, percentage (1–1000%), Fit-within, or Fill-cover modes.",
        "KB / MB adjusts compression and can reduce dimensions if needed. Targets from 10 KB to 20 MB are best effort.",
        "Quick dimension presets including 1920×1080, 1280×720, 1080×1080, 1080×1350, 1080×1920, 800×600, and 512×512.",
        "Lock or unlock aspect ratio and prevent accidental upscaling of smaller photos.",
        "Supports batch resizing up to 10 images with ZIP archive download.",
      ],
      useCases: [
        "Matching exact pixel dimensions required by university, visa, or job application portals.",
        "Preparing consistent 1080×1080 or 1080×1920 graphics for social posts and stories.",
        "Downscaling oversized camera photos into web-ready 1280×720 or 1920×1080 assets.",
      ],
      outputQualityInfo:
        "Multi-step high-quality canvas resampling keeps downscaled images sharp. Note that enlarging an image beyond its original pixel dimensions does not automatically restore lost detail.",
      limitationsInfo: `Supports JPG, JPEG, PNG, and WebP up to ${formatDecimalBytes(GLOBAL_PROCESSING_LIMITS.maxImageFileSizeBytes)} per file and 12,000 × 12,000 px (40 MP) on desktop.`,
      securityPrivacyInfo:
        "All resizing and resampling execute locally in your browser inside the ad-free workspace.",
      benefits: [
        "Pixels, percentage, fit, and fill resize modes",
        "Aspect ratio lock and upscaling guard",
        "Multi-step high-quality downscaling",
        "Batch resize with ZIP download",
      ],
      faqs: [
        {
          question: "How do I resize an image without distorting it?",
          answer:
            "Keep 'Aspect ratio locked' enabled and enter either the desired width or height; the other dimension adjusts proportionally.",
        },
        {
          question: "Does making a small image larger improve its sharpness?",
          answer:
            "No. Upscaling interpolates new pixels from existing ones and cannot recover fine detail that was not captured in the original image.",
        },
        {
          question:
            "Can I resize multiple photos to the same dimensions at once?",
          answer:
            "Yes. Upload up to 10 images on desktop, choose your target dimensions or percentage, and download them individually or as a ZIP bundle.",
        },
      ],
    },
    "crop-image": {
      h1: "Crop Images Online",
      primaryKeyword: "crop image online",
      secondaryKeywords: [
        "crop image online",
        "free photo cropper",
        "image cropper with presets",
        "photo crop online",
        "crop picture",
      ],
      longTailKeywords: [
        "crop image to 1:1 square",
        "crop photo to 16:9 online free",
        "crop image to exact pixels",
      ],
      shortDescription:
        "Crop images and photos in seconds for free directly in your browser. Drag to crop, set custom pixel sizes, or use 1:1, 16:9, 4:3 and 4:5 presets.",
      steps: [
        "Open the Crop Image workspace and select a JPG, PNG, or WebP image.",
        "Drag or resize the crop frame, pick an aspect ratio preset (Original, Freeform, 1:1, 4:3, 3:2, 16:9, 9:16, 4:5), or enter exact pixel coordinates.",
        "Click Crop Image and download your trimmed photo.",
      ],
      settingsInfo: [
        "Interactive drag-and-resize crop box with mouse, touch, and keyboard arrow support.",
        "Aspect ratio presets: Original, Freeform, 1:1, 4:3, 3:2, 16:9, 9:16, and 4:5.",
        "Direct pixel inputs for X, Y, width, and height plus zoom and reset controls.",
        "Export in the original format or convert to JPG, PNG, or WebP.",
      ],
      useCases: [
        "Trimming unwanted borders, screenshots, or background clutter from photos.",
        "Framing profile avatars to 1:1 squares or widescreen banners to 16:9.",
        "Preparing 4:5 portrait crops and 9:16 vertical mobile frames.",
      ],
      outputQualityInfo:
        "Cropping extracts the exact pixel region you select without scaling unless you request custom output dimensions.",
      limitationsInfo: `Processes 1 image at a time up to ${formatDecimalBytes(GLOBAL_PROCESSING_LIMITS.maxImageFileSizeBytes)} and 12,000 × 12,000 px (40 MP) on desktop.`,
      securityPrivacyInfo:
        "Interactive cropping and image export happen entirely on your device in your browser.",
      benefits: [
        "Interactive drag, resize, zoom, and keyboard controls",
        "8 standard aspect ratio presets plus freeform",
        "Exact pixel coordinate precision",
        "Works smoothly on desktop and mobile touchscreens",
      ],
      faqs: [
        {
          question: "Can I crop an image to exact pixel dimensions?",
          answer:
            "Yes. Use the custom width and height pixel fields alongside the visual crop box to lock in exact dimensions.",
        },
        {
          question: "Does cropping reduce quality of the kept area?",
          answer:
            "Cropping keeps the pixels inside your selection intact. Choose PNG for lossless output or high quality (90–95%) for JPG and WebP.",
        },
      ],
    },
    "jpg-to-png": {
      h1: "Convert JPG to PNG",
      primaryKeyword: "jpg to png",
      secondaryKeywords: [
        "jpeg to png",
        "jpg converter",
        "convert jpg to png online",
      ],
      longTailKeywords: [
        "convert jpg to png online free",
        "batch jpg to png converter",
        "change jpeg photo to png",
      ],
      shortDescription:
        "Convert JPG and JPEG images into PNG files online. Preview and download your converted images for free.",
      steps: [
        "Open the JPG to PNG workspace and select up to 10 JPG or JPEG files.",
        "Optionally adjust dimensions or strip metadata.",
        "Click Convert to PNG and download your lossless PNG file or ZIP archive.",
      ],
      settingsInfo: [
        "Batch converts up to 10 JPG/JPEG files at once.",
        "Preserves camera EXIF orientation automatically.",
        "Optional dimension resizing and metadata removal.",
      ],
      useCases: [
        "Converting JPG graphics into PNG before editing in design tools that prefer lossless raster layers.",
        "Preparing PNG assets for workflows or portals that specifically require `.png` uploads.",
      ],
      outputQualityInfo:
        "Outputs standard lossless PNG images at the original pixel resolution. Note that converting a previously compressed JPG into PNG prevents further compression loss, but does not restore detail already discarded by the original JPEG.",
      limitationsInfo: `Accepts JPG and JPEG files up to ${formatDecimalBytes(GLOBAL_PROCESSING_LIMITS.maxImageFileSizeBytes)} per image and 10 images per batch on desktop. PNG files are typically larger than the source JPGs.`,
      securityPrivacyInfo:
        "Conversion runs locally inside your browser workspace with zero server uploads.",
      benefits: [
        "Automatic EXIF orientation correction",
        "Optional resize during conversion",
        "Batch conversion with ZIP download",
        "No registration or watermarks",
      ],
      faqs: [
        {
          question: "Does converting JPG to PNG improve image quality?",
          answer:
            "No. Converting JPG to PNG preserves the current visual quality without additional JPEG compression, but it cannot recover detail that was already lost when the JPG was created.",
        },
        {
          question: "Why is the converted PNG larger than my JPG?",
          answer:
            "PNG uses lossless compression while JPG uses lossy compression, so photographic images almost always take more bytes in PNG format.",
        },
      ],
    },
    "png-to-jpg": {
      h1: "Convert PNG to JPG",
      primaryKeyword: "png to jpg",
      secondaryKeywords: [
        "png to jpeg",
        "png converter",
        "convert png to jpg online",
      ],
      longTailKeywords: [
        "convert transparent png to jpg",
        "png to jpg with white background",
        "reduce png size by converting to jpg",
      ],
      shortDescription:
        "Convert PNG images into JPG files online. Choose image quality and a background color for transparent areas.",
      steps: [
        "Open the PNG to JPG workspace and select one or more PNG files.",
        "Adjust JPG output quality (10–100%) and choose a background fill color (defaults to white) for transparent areas.",
        "Click Convert to JPG and save your files individually or as a ZIP bundle.",
      ],
      settingsInfo: [
        "Configurable JPG quality slider from 10% to 100%.",
        "Customizable background fill color (defaulting to white #FFFFFF) for transparent PNG pixels.",
        "Optional resize and metadata stripping during conversion.",
      ],
      useCases: [
        "Turning large PNG screenshots and photos into compact JPGs for email or web upload.",
        "Converting transparent PNG logos or signatures onto a clean white background for forms that only accept JPG.",
      ],
      outputQualityInfo:
        "JPG does not support alpha transparency, so transparent regions are cleanly composited onto your chosen background color before JPEG encoding.",
      limitationsInfo: `Accepts PNG files up to ${formatDecimalBytes(GLOBAL_PROCESSING_LIMITS.maxImageFileSizeBytes)} each and 10 files per batch on desktop. Animated APNGs export as static single-frame JPGs.`,
      securityPrivacyInfo:
        "All PNG decoding, background compositing, and JPG encoding stay inside your browser.",
      benefits: [
        "Custom background fill for transparent PNGs",
        "Adjustable JPG quality control",
        "Batch conversion up to 10 PNGs",
        "100% private browser execution",
      ],
      faqs: [
        {
          question:
            "What happens to transparent areas when converting PNG to JPG?",
          answer:
            "Because the JPG format does not support transparency, transparent pixels are filled with your selected background color (white by default).",
        },
        {
          question: "Will converting PNG to JPG make the file smaller?",
          answer:
            "For photos and rich screenshots, JPG is usually significantly smaller than PNG at 80–90% quality.",
        },
      ],
    },
    "webp-to-jpg": {
      h1: "Convert WebP to JPG",
      primaryKeyword: "webp to jpg",
      secondaryKeywords: [
        "webp converter",
        "convert webp to jpg",
        "webp to jpeg online",
      ],
      longTailKeywords: [
        "convert webp to jpg free",
        "save webp image as jpg",
        "batch webp to jpg converter",
      ],
      shortDescription:
        "Convert WebP images to JPG online using a free image converter with adjustable output quality.",
      steps: [
        "Open the WebP to JPG workspace and select up to 10 WebP files.",
        "Set your preferred JPG quality and background color for any transparent pixels.",
        "Click Convert to JPG and download your compatible JPG files.",
      ],
      settingsInfo: [
        "Adjustable JPG quality from 10% to 100%.",
        "Background color selector (default white) for transparent WebP images.",
        "Batch conversion with ZIP archive support.",
      ],
      useCases: [
        "Opening or editing images saved from the web in older software that does not accept `.webp`.",
        "Uploading photos to application portals or printers that require `.jpg` files.",
      ],
      outputQualityInfo:
        "Decodes WebP frames at full resolution and encodes standard baseline JPGs with configurable quality.",
      limitationsInfo: `Supports WebP files up to ${formatDecimalBytes(GLOBAL_PROCESSING_LIMITS.maxImageFileSizeBytes)} on desktop. Animated WebP files export as static single-frame JPGs.`,
      securityPrivacyInfo:
        "Runs locally in your browser with zero server transmission.",
      benefits: [
        "Universal JPG compatibility",
        "Custom quality and transparency fill",
        "Batch WebP conversion",
        "Zero uploads or sign-up",
      ],
      faqs: [
        {
          question: "Can I convert animated WebP files to JPG?",
          answer:
            "JPG is a single-frame format, so animated WebP inputs export as a static JPG using the first frame, with a clear notice in the workspace.",
        },
      ],
    },
    "webp-to-png": {
      h1: "Convert WebP to PNG",
      primaryKeyword: "webp to png",
      secondaryKeywords: [
        "convert webp to png",
        "webp converter",
        "webp to lossless png",
      ],
      longTailKeywords: [
        "convert transparent webp to png",
        "webp to png online free",
        "batch webp to png converter",
      ],
      shortDescription:
        "Convert WebP images into PNG files online. Download converted images with transparency where supported.",
      steps: [
        "Open the WebP to PNG workspace and choose one or more WebP images.",
        "Optionally resize dimensions before exporting.",
        "Click Convert to PNG and download your lossless PNG images.",
      ],
      settingsInfo: [
        "Preserves alpha transparency from transparent WebP images.",
        "Exports clean lossless PNG files without extra metadata.",
        "Supports batch conversion up to 10 files.",
      ],
      useCases: [
        "Converting transparent WebP stickers, icons, and graphics into PNG for editing apps.",
        "Ensuring broad compatibility across legacy document and presentation editors.",
      ],
      outputQualityInfo:
        "Decodes WebP images cleanly and exports lossless PNG with full alpha channel preservation.",
      limitationsInfo: `Supports WebP files up to ${formatDecimalBytes(GLOBAL_PROCESSING_LIMITS.maxImageFileSizeBytes)} on desktop. Animated WebP inputs produce a static single-frame PNG.`,
      securityPrivacyInfo:
        "All WebP decoding and PNG encoding execute inside your browser.",
      benefits: [
        "Preserves alpha transparency",
        "Lossless PNG output",
        "Batch ZIP download",
        "Free and private",
      ],
      faqs: [
        {
          question: "Does WebP to PNG preserve transparency?",
          answer:
            "Yes. Alpha transparency in the source WebP image is preserved in the exported PNG.",
        },
      ],
    },
    "jpg-to-webp": {
      h1: "Convert JPG to WebP",
      primaryKeyword: "jpg to webp",
      secondaryKeywords: [
        "convert jpg to webp",
        "jpeg to webp",
        "webp optimizer",
      ],
      longTailKeywords: [
        "convert jpg to webp for website",
        "reduce jpg size with webp",
        "batch jpg to webp converter",
      ],
      shortDescription:
        "Convert JPG images into WebP format online. Adjust output quality and optimize images for the web.",
      steps: [
        "Open the JPG to WebP workspace and select up to 10 JPG or JPEG photos.",
        "Adjust the WebP quality slider (default 82%) and optional dimensions.",
        "Click Convert to WebP and download your web-optimized WebP files.",
      ],
      settingsInfo: [
        "WebP quality slider (10–100%) for balancing size and sharpness.",
        "Preserves EXIF orientation automatically.",
        "Optional dimension resizing and batch ZIP download.",
      ],
      useCases: [
        "Speeding up website Core Web Vitals (LCP) by serving smaller WebP assets instead of large JPGs.",
        "Optimizing blog graphics, hero banners, and e-commerce thumbnails.",
      ],
      outputQualityInfo:
        "WebP typically achieves 20–35% smaller file sizes than equivalent-quality JPEG for web photos.",
      limitationsInfo: `Supports JPG and JPEG files up to ${formatDecimalBytes(GLOBAL_PROCESSING_LIMITS.maxImageFileSizeBytes)} on desktop.`,
      securityPrivacyInfo:
        "Conversion runs locally in your browser without uploading photos to any server.",
      benefits: [
        "Smaller web-ready image sizes",
        "Configurable quality slider",
        "Batch conversion and ZIP download",
        "EXIF orientation preserved",
      ],
      faqs: [
        {
          question: "What quality setting is best for JPG to WebP?",
          answer:
            "75% to 85% quality usually gives sharp visual results at a substantially smaller file size than JPG.",
        },
      ],
    },
    "png-to-webp": {
      h1: "Convert PNG to WebP",
      primaryKeyword: "png to webp",
      secondaryKeywords: [
        "convert png to webp",
        "transparent webp",
        "png optimizer",
      ],
      longTailKeywords: [
        "convert transparent png to webp",
        "png to webp online free",
        "reduce png size with webp",
      ],
      shortDescription:
        "Convert PNG images into WebP format online with supported transparency and quality settings.",
      steps: [
        "Open the PNG to WebP workspace and select up to 10 PNG files.",
        "Adjust WebP output quality and optional resize settings.",
        "Click Convert to WebP and download your lightweight WebP files.",
      ],
      settingsInfo: [
        "Preserves full alpha channel transparency in WebP output.",
        "Adjustable WebP quality control (10–100%).",
        "Supports batch conversion up to 10 images.",
      ],
      useCases: [
        "Shrinking transparent UI screenshots, logos, and product cutouts for faster websites.",
        "Replacing heavy RGBA PNGs with compact WebP images while keeping transparent backgrounds.",
      ],
      outputQualityInfo:
        "Encodes transparent WebP images using browser-native WebP support while keeping crisp edges.",
      limitationsInfo: `Supports PNG files up to ${formatDecimalBytes(GLOBAL_PROCESSING_LIMITS.maxImageFileSizeBytes)} on desktop. Animated APNGs export as static single-frame WebP.`,
      securityPrivacyInfo:
        "Processed locally on your device inside the isolated workspace.",
      benefits: [
        "Keeps transparent backgrounds intact",
        "Dramatically smaller than RGBA PNGs",
        "Batch conversion with ZIP download",
        "Free with no watermarks",
      ],
      faqs: [
        {
          question: "Does PNG to WebP keep transparent backgrounds?",
          answer:
            "Yes. Transparent regions from your PNG are preserved cleanly in the WebP output.",
        },
      ],
    },
  };

export const TOOL_SEO_REGISTRY: readonly ToolSeoRegistryEntry[] =
  TOOL_REGISTRY.map((tool) => {
    const content = VERIFIED_TOOL_SEO_CONTENT[tool.id];
    const indexable = isToolEnabledForRelease(tool) && Boolean(content);
    return {
      toolId: tool.id,
      slug: tool.slug,
      seoTitle: tool.seoTitle,
      metaDescription: tool.seoDescription,
      h1: content?.h1 ?? tool.name,
      primaryKeyword: content?.primaryKeyword ?? tool.name.toLowerCase(),
      secondaryKeywords:
        content?.secondaryKeywords ?? tool.keywords.slice(0, 3),
      longTailKeywords: content?.longTailKeywords ?? tool.keywords,
      searchIntent: "transactional",
      canonicalUrl: `${DOMAIN_CONFIG.canonicalOrigin}/${tool.slug}/`,
      ogTitle: tool.seoTitle,
      ogDescription: tool.seoDescription,
      ogImage: STUDIO_TOOLS.some((s) => s.id === tool.id)
        ? "/og-image.png"
        : `/og/${tool.slug}.png`,
      faqs: content?.faqs ?? [],
      relatedTools: tool.relatedTools,
      implementationStatus: tool.status,
      verificationStatus: tool.verificationStatus ?? "pending",
      indexingEligibility: indexable,
      lastModified: [
        "compress-pdf",
        "extract-pdf-pages",
        "rotate-pdf",
        "add-page-numbers",
      ].includes(tool.id)
        ? "2026-12-28"
        : STUDIO_TOOLS.some((s) => s.id === tool.id)
          ? "2026-12-21"
          : !indexable
            ? LAST_MEANINGFUL_SEO_UPDATE
            : [
                  "compress-image",
                  "resize-image",
                  "compress-pdf",
                  "merge-pdf",
                  "split-pdf",
                  "jpg-to-pdf",
                  "pdf-to-jpg",
                  "unlock-pdf",
                  "protect-pdf",
                ].includes(tool.id)
              ? "2026-12-21"
              : "2026-12-16",
    };
  });

export function getToolSeoEntry(
  toolId: string,
): ToolSeoRegistryEntry | undefined {
  return TOOL_SEO_REGISTRY.find((entry) => entry.toolId === toolId);
}

export function getIndexableToolSeoEntries(): readonly ToolSeoRegistryEntry[] {
  return TOOL_SEO_REGISTRY.filter((entry) => entry.indexingEligibility);
}

export function getVerifiedToolSeoContent(
  toolId: string,
): VerifiedToolSeoContent | undefined {
  return VERIFIED_TOOL_SEO_CONTENT[toolId];
}
