import { DOMAIN_CONFIG } from "@pdftoolkit/config";
import { TOOL_REGISTRY, isToolEnabledForRelease } from "@pdftoolkit/tool-registry";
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
  readonly securityPrivacyInfo: string;
  readonly benefits: readonly string[];
  readonly faqs: readonly ToolFaqItem[];
}

export const LAST_MEANINGFUL_SEO_UPDATE = "2026-12-10";

export const VERIFIED_TOOL_SEO_CONTENT: Record<string, VerifiedToolSeoContent> = {
  "merge-pdf": {
    h1: "Merge PDF Files Online for Free",
    primaryKeyword: "merge PDF",
    secondaryKeywords: ["combine PDF", "PDF merger free", "join PDF files"],
    longTailKeywords: [
      "merge multiple PDFs into one",
      "combine PDF without registration",
      "merge PDF files in order online free",
    ],
    shortDescription:
      "Combine multiple PDF documents into one ordered PDF file online for free. Reorder files before merging and download with no registration or watermark.",
    steps: [
      "Open the isolated Merge PDF workspace.",
      "Select or drop two or more PDF files from your device.",
      "Reorder files using drag-and-drop or keyboard arrow controls, and customize your output filename.",
      "Click Merge PDF and download your combined document.",
    ],
    settingsInfo: [
      "Drag-and-drop and keyboard-accessible file ordering before merging.",
      "Custom output filename configuration.",
      "Supports up to 10 PDF files per batch (up to 50 MB total and 300 combined pages on desktop).",
    ],
    useCases: [
      "Combining multi-part contracts, proposals, or invoices into one shareable PDF.",
      "Merging scanned certificates, IDs, and cover letters for job or university applications.",
      "Consolidating monthly financial reports or lecture slides into a single reference file.",
    ],
    outputQualityInfo:
      "Pages are copied structurally using pdf-lib without re-rasterizing vector text or embedded fonts, preserving original document clarity and page dimensions.",
    securityPrivacyInfo:
      "Merging runs locally inside your browser in the ad-free tools.pdftoolkit.in workspace. Your PDFs are never uploaded to permanent storage or exposed to third-party scripts.",
    benefits: [
      "Multi-file selection with instant batch size, file count, and page-limit checks.",
      "Accessible drag-and-drop and keyboard reordering.",
      "No registration, no subscription, and no watermarks.",
    ],
    faqs: [
      {
        question: "How many PDF files can I merge at once?",
        answer:
          "Desktop limits support up to 10 PDF files per batch (up to 50 MB total and 300 combined pages). Conservative limits apply automatically on mobile devices.",
      },
      {
        question: "Can I reorder files before merging?",
        answer:
          "Yes. You can drag-and-drop file cards or use the keyboard-accessible up/down controls in the workspace before generating the merged PDF.",
      },
      {
        question: "Does merging PDFs reduce text or image quality?",
        answer:
          "No. Merge PDF combines existing PDF page streams without re-compressing or rasterizing your text and graphics.",
      },
    ],
  },
  "split-pdf": {
    h1: "Split PDF Files Online for Free",
    primaryKeyword: "split PDF",
    secondaryKeywords: ["PDF splitter", "separate PDF pages", "divide PDF"],
    longTailKeywords: [
      "split PDF by page range",
      "split PDF into individual pages",
      "separate PDF pages online free without registration",
    ],
    shortDescription:
      "Split PDF documents into separate files or custom page ranges online for free. Extract individual pages and download them as PDFs or a ZIP bundle.",
    steps: [
      "Open the isolated Split PDF workspace.",
      "Select a PDF document up to 20 MB (200 pages max on desktop).",
      "Choose custom page ranges (such as 1-5, 6-10), split every N pages, or split into individual pages.",
      "Click Split PDF and download individual files or a bundled ZIP archive.",
    ],
    settingsInfo: [
      "Custom page range syntax (e.g., 1-3, 5, 8-12).",
      "Fixed-interval splitting (every N pages) or single-page extraction.",
      "Automatic ZIP packaging when multiple output PDFs are generated.",
    ],
    useCases: [
      "Separating multi-invoice PDFs into individual billing files.",
      "Dividing large e-books, manuals, or reports into smaller chapter PDFs.",
      "Pulling specific sections from legal or academic documents for sharing.",
    ],
    outputQualityInfo:
      "Each split PDF retains the original vector text, fonts, and embedded image resolution of the source pages.",
    securityPrivacyInfo:
      "All page parsing and splitting execute locally inside your browser workspace with zero server upload or permanent file retention.",
    benefits: [
      "Flexible range syntax (1-5, 6-10, or 1,3,5) plus fixed-interval splitting.",
      "Lazy-rendered page thumbnails for fast visual verification.",
      "Validates every generated PDF output before download.",
    ],
    faqs: [
      {
        question: "Can I download all split PDFs at once?",
        answer:
          "Yes. When multiple PDFs are created, PDFToolkit packages them into a single ZIP archive for one-click download alongside individual file links.",
      },
      {
        question: "Can I split a PDF by custom page ranges?",
        answer:
          "Yes. Enter custom ranges like 1-4, 5-8, or single pages like 2, 7 to create separate PDF files for each range.",
      },
    ],
  },
  "compress-pdf": {
    h1: "Free Online PDF Compressor",
    primaryKeyword: "compress PDF",
    secondaryKeywords: [
      "PDF compressor free",
      "reduce PDF size",
      "PDF size reducer",
    ],
    longTailKeywords: [
      "compress PDF to KB",
      "compress PDF to MB",
      "reduce PDF size for email",
      "compress PDF to 200 KB online free",
    ],
    shortDescription:
      "Reduce PDF file size online for free. Choose Recommended, Maximum Quality, or Maximum Compression, or set a custom KB or MB target size.",
    steps: [
      "Open the isolated Compress PDF workspace.",
      "Select up to 5 PDF documents (up to 20 MB each, 200 combined pages on desktop).",
      "Choose Recommended, Maximum Quality, Maximum Compression, or enter a custom KB/MB target size.",
      "Click Compress PDF and download your optimized PDF or ZIP archive.",
    ],
    settingsInfo: [
      "Compression presets: Recommended, Maximum Quality, and Maximum Compression.",
      "Custom Target Size mode supporting KB and MB goals (including 50 KB, 100 KB, 200 KB, 300 KB, 500 KB, 1 MB, 2 MB, and 5 MB presets).",
      "Optional advanced controls for DPI/image quality adjustments where supported.",
    ],
    useCases: [
      "Shrinking scanned certificates, resumes, and forms to meet 100 KB, 200 KB, or 500 KB portal limits.",
      "Reducing large PDF reports and slide decks so they fit email attachment limits.",
      "Optimizing multi-page documents for faster sharing on messaging apps and web uploads.",
    ],
    outputQualityInfo:
      "Structural stream optimization and QPDF WebAssembly compression preserve selectable text and page dimensions. When aggressive KB targets require image downsampling, PDFToolkit targets the closest valid output without promising impossible ratios on already-dense files.",
    securityPrivacyInfo:
      "Compression runs locally in your browser using WebAssembly (QPDF) and Web Workers. Confidential resumes, tax forms, and IDs never leave your device.",
    benefits: [
      "Structural stream compression and embedded image optimization in-browser.",
      "Custom KB/MB target-size optimizer with quick presets from 50 KB to 5 MB.",
      "Before-and-after file size comparison with percentage savings.",
    ],
    faqs: [
      {
        question: "Can I compress a PDF to an exact KB target like 100 KB or 200 KB?",
        answer:
          "Yes, you can select presets from 50 KB to 5 MB or enter a custom KB/MB target. Target sizes are best-effort goals; if an exact size cannot be reached cleanly, PDFToolkit provides the closest valid output.",
      },
      {
        question: "Will compressing a PDF blur my text?",
        answer:
          "Recommended and Maximum Quality modes prioritize sharp vector text. Heavy image-only scans may be downsampled when targeting very small KB limits.",
      },
    ],
  },
  "pdf-to-jpg": {
    h1: "Free PDF to JPG Converter",
    primaryKeyword: "PDF to JPG",
    secondaryKeywords: [
      "PDF to JPEG",
      "PDF to image converter",
      "convert PDF pages to JPG",
    ],
    longTailKeywords: [
      "high-resolution PDF to JPG",
      "convert PDF pages to JPG online free",
      "extract pages from PDF as JPG images",
    ],
    shortDescription:
      "Convert PDF pages into JPG images online for free. Choose individual pages or convert your entire PDF document with configurable DPI and quality.",
    steps: [
      "Open the isolated PDF to JPG workspace.",
      "Select a PDF document up to 20 MB.",
      "Choose your DPI resolution (72–300 DPI), JPG quality (10–100%), and optional page range.",
      "Convert and download individual JPG images or a ZIP archive.",
    ],
    settingsInfo: [
      "Selectable rendering resolution from 72 DPI up to 300 DPI.",
      "Adjustable JPG quality slider (10% to 100%, default 85%).",
      "All pages or custom page-range selection.",
    ],
    useCases: [
      "Sharing individual PDF pages as images in presentations, social posts, or messaging apps.",
      "Converting PDF flyers, brochures, or certificates into web-ready JPG files.",
      "Previewing or embedding document pages in tools that only accept image uploads.",
    ],
    outputQualityInfo:
      "Pages are rendered sequentially using PDF.js with pixel-budget guards to keep text crisp while preventing browser memory crashes.",
    securityPrivacyInfo:
      "Conversion runs locally inside your browser workspace—no document pages are uploaded to external rendering servers.",
    benefits: [
      "Sequential rendering prevents browser memory exhaustion on multi-page PDFs.",
      "Enforces pixel limits before canvas allocation for stability.",
      "Supports single-image download or one-click ZIP archive.",
    ],
    faqs: [
      {
        question: "What is the default DPI and JPG quality?",
        answer:
          "PDF to JPG defaults to 150 DPI and 85% JPG quality, and you can adjust resolution up to 300 DPI for sharper output.",
      },
      {
        question: "Can I convert only specific PDF pages to JPG?",
        answer:
          "Yes. You can specify a custom page range or convert every page in the document.",
      },
    ],
  },
  "jpg-to-pdf": {
    h1: "Free JPG to PDF Converter",
    primaryKeyword: "JPG to PDF",
    secondaryKeywords: ["JPEG to PDF", "photo to PDF", "image to PDF"],
    longTailKeywords: [
      "multiple JPG to PDF",
      "combine images into PDF",
      "convert JPG photos to PDF online free",
    ],
    shortDescription:
      "Convert JPG and JPEG images into PDF files for free. Combine multiple photos, adjust page orientation and margins, and download your PDF.",
    steps: [
      "Open the isolated JPG to PDF workspace.",
      "Select and reorder one or more JPG or JPEG images (up to 15 MB each on desktop).",
      "Choose page size (A4, Letter, Fit-to-image, and more), orientation, and margin presets.",
      "Click Convert to PDF and download your combined document.",
    ],
    settingsInfo: [
      "Page size options: A3, A4, A5, Letter, Legal, and Fit-to-image.",
      "Portrait, landscape, or auto orientation.",
      "Configurable page margins and drag-and-drop image ordering.",
    ],
    useCases: [
      "Turning smartphone photos of receipts, IDs, or handwritten notes into one PDF.",
      "Compiling scanned application documents into a single A4 or Letter PDF.",
      "Creating printable photo sheets or portfolios from JPEG images.",
    ],
    outputQualityInfo:
      "JPEG bytes are embedded directly into the PDF container without unnecessary re-encoding, preserving your original photo quality and aspect ratio.",
    securityPrivacyInfo:
      "Processing happens 100% in your browser. Personal photos and scanned documents never leave your device.",
    benefits: [
      "Direct JPEG embedding avoids quality loss from double compression.",
      "Supports standard print sizes plus Fit-to-image.",
      "Free, fast, and no watermark.",
    ],
    faqs: [
      {
        question: "How many JPG images can I combine into one PDF?",
        answer:
          "Desktop limits support up to 10 images per batch (up to 15 MB per image and 50 MB total per batch).",
      },
      {
        question: "Will my JPG photos be stretched or cropped?",
        answer:
          "No. PDFToolkit preserves the original aspect ratio of every image within your chosen page size and margins.",
      },
    ],
  },
  "png-to-pdf": {
    h1: "Free PNG to PDF Converter",
    primaryKeyword: "PNG to PDF",
    secondaryKeywords: [
      "PNG image to PDF",
      "multiple PNG to PDF",
      "convert PNG to PDF free",
    ],
    longTailKeywords: [
      "combine PNG files into PDF",
      "convert transparent PNG to PDF online",
      "screenshots to PDF free",
    ],
    shortDescription:
      "Convert PNG images into a PDF document online for free. Arrange multiple images and customize page size, margins, and orientation.",
    steps: [
      "Open the isolated PNG to PDF workspace.",
      "Select and reorder one or more PNG images.",
      "Choose page size, orientation, and margin settings.",
      "Click Convert to PDF and download your finished PDF.",
    ],
    settingsInfo: [
      "Page size options: A3, A4, A5, Letter, Legal, and Fit-to-image.",
      "Portrait, landscape, or auto orientation.",
      "Drag-and-drop image ordering before PDF generation.",
    ],
    useCases: [
      "Combining UI screenshots, diagrams, or design mockups into a single PDF.",
      "Converting scanned PNG documents into a standard printable PDF.",
      "Packaging lossless PNG graphics for client review.",
    ],
    outputQualityInfo:
      "PNG images are embedded losslessly with alpha transparency preserved, avoiding JPEG compression artifacts around sharp text and line art.",
    securityPrivacyInfo:
      "100% browser-based processing inside the isolated workspace; no files are uploaded or stored on any server.",
    benefits: [
      "Preserves lossless PNG sharpness and transparency.",
      "Supports multi-image ordering and standard print page sizes.",
      "No registration or watermarks.",
    ],
    faqs: [
      {
        question: "Are transparent PNGs supported?",
        answer:
          "Yes. PNG alpha channels are preserved cleanly when embedded into PDF pages.",
      },
      {
        question: "Can I combine multiple PNG screenshots into one PDF?",
        answer:
          "Yes. You can select up to 10 PNG files per batch on desktop, reorder them, and export a single PDF.",
      },
    ],
  },
  "pdf-to-png": {
    h1: "Free PDF to PNG Converter",
    primaryKeyword: "PDF to PNG",
    secondaryKeywords: [
      "PDF pages to PNG",
      "PDF to PNG converter free",
      "high-resolution PDF to PNG",
    ],
    longTailKeywords: [
      "PDF to PNG 300 DPI",
      "convert PDF to lossless PNG online",
      "save PDF pages as PNG images",
    ],
    shortDescription:
      "Convert PDF pages to lossless PNG images online for free. Select your preferred pages and resolution settings (up to 300 DPI) before downloading.",
    steps: [
      "Open the isolated PDF to PNG workspace.",
      "Select your PDF document (up to 20 MB on desktop).",
      "Choose your target DPI (72–300 DPI) and optional page range.",
      "Convert and download individual PNG files or a bundled ZIP archive.",
    ],
    settingsInfo: [
      "Resolution selector from 72 DPI to 300 DPI.",
      "Full-document or custom page-range conversion.",
      "Individual PNG downloads or one-click ZIP archive.",
    ],
    useCases: [
      "Exporting PDF charts, CAD drawings, or text-heavy pages without JPEG compression blur.",
      "Creating crisp image assets from PDF slides or forms for web or design tools.",
      "Extracting high-DPI page previews for documentation.",
    ],
    outputQualityInfo:
      "PNG output is lossless, keeping thin lines, small text, and flat graphics crisp—especially at 150–300 DPI.",
    securityPrivacyInfo:
      "All PDF rendering happens locally in your browser workspace using PDF.js; files are never sent to external servers.",
    benefits: [
      "Lossless PNG output with sharp text and graphics.",
      "Supports up to 300 DPI with pixel-budget memory protection.",
      "Free and watermark-free.",
    ],
    faqs: [
      {
        question: "When should I choose PDF to PNG instead of PDF to JPG?",
        answer:
          "Choose PNG when you need lossless clarity for text, diagrams, tables, or UI screenshots. Choose JPG for smaller file sizes on photo-heavy pages.",
      },
      {
        question: "Does PDF to PNG support 300 DPI?",
        answer:
          "Yes, you can select up to 300 DPI within safe browser pixel limits.",
      },
    ],
  },
  "rotate-pdf": {
    h1: "Rotate PDF Pages Online for Free",
    primaryKeyword: "rotate PDF",
    secondaryKeywords: [
      "rotate PDF online free",
      "change PDF orientation",
      "fix sideways PDF",
    ],
    longTailKeywords: [
      "rotate PDF 90 degrees",
      "rotate PDF 180 degrees",
      "rotate individual PDF pages online free",
    ],
    shortDescription:
      "Rotate PDF pages online for free. Change the orientation of individual pages or your entire document by 90°, 180°, or 270° and download the corrected PDF.",
    steps: [
      "Open the isolated Rotate PDF workspace.",
      "Select a PDF file up to 20 MB.",
      "Rotate all pages together or adjust individual page thumbnails by 90°, 180°, or 270°.",
      "Click Rotate PDF and download your permanently oriented document.",
    ],
    settingsInfo: [
      "Per-page and batch rotation controls (90° clockwise, 90° counter-clockwise, 180°).",
      "Visual page thumbnail previews to verify orientation before saving.",
    ],
    useCases: [
      "Fixing scanned documents or forms that were saved upside down or sideways.",
      "Correcting mixed portrait and landscape pages in a single report.",
      "Preparing presentation handouts or blueprints for proper viewing.",
    ],
    outputQualityInfo:
      "Page rotation updates the PDF page rotation metadata cleanly without re-rendering or degrading text and image quality.",
    securityPrivacyInfo:
      "All page inspection and rotation happen locally in your browser; your documents never leave your device.",
    benefits: [
      "Rotate individual pages or the entire document in one pass.",
      "Zero quality loss—text and vectors remain untouched.",
      "No registration or watermarks.",
    ],
    faqs: [
      {
        question: "Are the page rotations permanent in the downloaded PDF?",
        answer:
          "Yes. The exported PDF saves the updated page orientation so it opens correctly in every PDF viewer.",
      },
      {
        question: "Can I rotate only one page instead of the whole PDF?",
        answer:
          "Yes. You can rotate individual pages independently or apply a rotation to all pages at once.",
      },
    ],
  },
  "remove-pdf-pages": {
    h1: "Remove Pages from PDF Online for Free",
    primaryKeyword: "remove PDF pages",
    secondaryKeywords: [
      "delete PDF pages",
      "PDF page remover",
      "remove unwanted PDF pages",
    ],
    longTailKeywords: [
      "delete specific pages from PDF",
      "remove blank pages from PDF online free",
      "delete pages from PDF without registration",
    ],
    shortDescription:
      "Delete unwanted pages from PDF documents online for free. Select the pages you want to remove visually or by page number and download your updated PDF.",
    steps: [
      "Open the isolated Remove PDF Pages workspace.",
      "Select a PDF document up to 20 MB.",
      "Click page thumbnails or enter page numbers/ranges to mark pages for deletion.",
      "Click Remove Pages and download your updated PDF.",
    ],
    settingsInfo: [
      "Visual thumbnail selection plus comma/range page input.",
      "Prevents deleting all pages so your output PDF always remains valid.",
    ],
    useCases: [
      "Deleting blank, cover, or appendix pages from exported reports.",
      "Removing confidential or irrelevant pages before sharing a PDF externally.",
      "Trimming scanned packets down to only the required pages.",
    ],
    outputQualityInfo:
      "Remaining pages are copied intact without recompression, preserving original text, links, and resolution.",
    securityPrivacyInfo:
      "Page removal runs locally in your browser workspace. Sensitive pages you delete are never transmitted to any server.",
    benefits: [
      "Visual thumbnail selection makes it easy to spot blank or unwanted pages.",
      "Preserves original formatting on all kept pages.",
      "Free, fast, and private.",
    ],
    faqs: [
      {
        question: "Can I remove multiple non-consecutive pages at once?",
        answer:
          "Yes. Select any combination of individual pages or ranges (such as 2, 5-7, 10) to remove them in a single pass.",
      },
    ],
  },
  "extract-pdf-pages": {
    h1: "Extract Pages from PDF Online for Free",
    primaryKeyword: "extract PDF pages",
    secondaryKeywords: [
      "extract pages from PDF",
      "PDF page extractor",
      "save selected PDF pages",
    ],
    longTailKeywords: [
      "extract specific pages from PDF online free",
      "save one page of PDF as new PDF",
      "extract PDF pages without registration",
    ],
    shortDescription:
      "Extract selected pages from a PDF document and save them as a new PDF file. Free online PDF page extraction without registration.",
    steps: [
      "Open the isolated Extract PDF Pages workspace.",
      "Select a PDF document up to 20 MB.",
      "Pick the exact pages or ranges you want to keep.",
      "Click Extract Pages and download your new standalone PDF.",
    ],
    settingsInfo: [
      "Interactive page thumbnail selector and range input.",
      "Outputs a clean standalone PDF containing only your selected pages.",
    ],
    useCases: [
      "Saving a single signed page or invoice from a multi-page PDF packet.",
      "Extracting one chapter or worksheet from a larger textbook or manual.",
      "Sharing only relevant pages from a lengthy contract.",
    ],
    outputQualityInfo:
      "Extracted pages preserve 100% of their original vector text, fonts, and embedded images.",
    securityPrivacyInfo:
      "Extraction runs completely inside your browser workspace with no server upload or storage.",
    benefits: [
      "Quickly isolate the exact pages you need into a new PDF.",
      "Zero quality degradation.",
      "No account or watermark.",
    ],
    faqs: [
      {
        question: "Does extracting pages modify my original PDF file?",
        answer:
          "No. Your original file stays untouched on your device, and PDFToolkit creates a brand-new PDF containing only the selected pages.",
      },
    ],
  },
  "organize-pdf": {
    h1: "Organize and Reorder PDF Pages Online",
    primaryKeyword: "organize PDF",
    secondaryKeywords: [
      "reorder PDF pages",
      "rearrange PDF pages",
      "arrange PDF",
    ],
    longTailKeywords: [
      "change PDF page order",
      "rearrange PDF pages online free",
      "sort and rotate PDF pages in browser",
    ],
    shortDescription:
      "Reorder and organize PDF pages online for free. Arrange pages in your preferred order, rotate or remove extras, and download your updated PDF document.",
    steps: [
      "Open the isolated Organize PDF workspace.",
      "Select a PDF file up to 20 MB.",
      "Drag-and-drop page thumbnails (or use keyboard controls) to reorder, rotate, or delete pages.",
      "Click Save Organized PDF to download the updated document.",
    ],
    settingsInfo: [
      "Visual page grid with drag-and-drop and keyboard reordering.",
      "Per-page rotate and remove controls in the same workspace.",
    ],
    useCases: [
      "Fixing out-of-order scanned pages before submitting an application.",
      "Reorganizing presentation handouts or multi-section portfolios.",
      "Cleaning up a document by removing and rotating pages while reordering.",
    ],
    outputQualityInfo:
      "Pages are reassembled structurally using pdf-lib, keeping all text selectable and images at original resolution.",
    securityPrivacyInfo:
      "All thumbnail rendering and page reordering occur locally in your browser without uploading files.",
    benefits: [
      "All-in-one visual page organizer: reorder, rotate, and delete.",
      "Accessible drag-and-drop and keyboard controls.",
      "No watermarks or sign-up.",
    ],
    faqs: [
      {
        question: "Can I reorder and rotate pages at the same time?",
        answer:
          "Yes. Organize PDF lets you rearrange page order, rotate individual pages, and remove unwanted pages before exporting.",
      },
    ],
  },
  "add-page-numbers": {
    h1: "Add Page Numbers to PDF Online for Free",
    primaryKeyword: "add page numbers to PDF",
    secondaryKeywords: [
      "number PDF pages",
      "PDF pagination",
      "insert page numbers in PDF",
    ],
    longTailKeywords: [
      "add page numbers to PDF online free",
      "customize PDF page number position and format",
      "number PDF pages without watermark",
    ],
    shortDescription:
      "Add page numbers to PDF documents online for free. Customize numbering position, format, starting number, and font settings before downloading.",
    steps: [
      "Open the isolated Add Page Numbers workspace.",
      "Select a PDF document up to 20 MB.",
      "Choose position (header/footer, left/center/right), format (e.g., 1, Page 1, 1 of N), starting number, and font size.",
      "Click Add Page Numbers and download your numbered PDF.",
    ],
    settingsInfo: [
      "6 header/footer placement positions.",
      "Multiple numbering formats including 1, Page 1, and 1 of N.",
      "Configurable starting page number, font size, and margin offset.",
    ],
    useCases: [
      "Numbering legal briefs, academic theses, and business proposals before printing.",
      "Adding consistent pagination after merging multiple PDFs together.",
      "Formatting multi-page manuals and handbooks for easy reference.",
    ],
    outputQualityInfo:
      "Page numbers are drawn as crisp vector text directly onto each PDF page without altering existing page content.",
    securityPrivacyInfo:
      "Pagination runs locally inside your browser workspace with zero file upload.",
    benefits: [
      "Flexible header and footer positioning with clean vector typography.",
      "Custom starting number and format options.",
      "Free with no watermarks.",
    ],
    faqs: [
      {
        question: "Can I start numbering from a number other than 1?",
        answer:
          "Yes. You can set a custom starting page number and choose formats such as 1, Page 1, or 1 of N.",
      },
    ],
  },
  "unlock-pdf": {
    h1: "Unlock Password-Protected PDF Files",
    primaryKeyword: "unlock PDF",
    secondaryKeywords: [
      "remove PDF password",
      "PDF password remover",
      "decrypt PDF with password",
    ],
    longTailKeywords: [
      "unlock protected PDF with password",
      "remove known password from PDF online free",
      "decrypt authorized PDF locally in browser",
    ],
    shortDescription:
      "Unlock PDF documents you are authorized to access. Enter the required password and download your decrypted PDF locally without registration.",
    steps: [
      "Open the isolated Unlock PDF workspace.",
      "Select a password-protected PDF document up to 20 MB.",
      "Enter the authorized document password and confirm authorization.",
      "Decrypt locally in your browser and download the unlocked PDF.",
    ],
    settingsInfo: [
      "Supports standard PDF RC4, AES-128, and AES-256 decryption when the authorized password is provided.",
      "Rate-limited password attempts (up to 5 failed attempts before a 60-second cooldown).",
    ],
    useCases: [
      "Removing the open password from bank statements, tax forms, or payslips you own so you can print or archive them.",
      "Unlocking authorized PDFs before merging, splitting, or compressing them.",
    ],
    outputQualityInfo:
      "Decryption removes encryption wrappers while keeping all pages, text, and graphics identical to the original document.",
    securityPrivacyInfo:
      "Decryption runs 100% locally in your browser via QPDF WebAssembly. Your password and document contents are never transmitted to any server or analytics tool.",
    benefits: [
      "Client-side decryption ensures passwords never leave your device.",
      "Verifies that the unlocked PDF opens cleanly without a password.",
      "No registration and no server storage.",
    ],
    faqs: [
      {
        question: "Can Unlock PDF bypass or crack an unknown password?",
        answer:
          "No. PDFToolkit only decrypts PDF documents when you provide the authorized password. It does not crack or bypass unknown passwords.",
      },
      {
        question: "Is my PDF password sent to a server?",
        answer:
          "Never. Decryption runs locally in your browser using QPDF WebAssembly, and passwords are never logged or transmitted.",
      },
    ],
  },
  "protect-pdf": {
    h1: "Password Protect PDF Files Online for Free",
    primaryKeyword: "protect PDF",
    secondaryKeywords: [
      "password protect PDF",
      "encrypt PDF online",
      "add password to PDF",
    ],
    longTailKeywords: [
      "lock PDF with password online free",
      "AES-256 PDF encryption in browser",
      "encrypt sensitive PDF without uploading",
    ],
    shortDescription:
      "Protect your PDF documents with AES-256 password encryption. Choose a strong password and download your encrypted PDF online for free.",
    steps: [
      "Open the isolated Protect PDF workspace.",
      "Select a PDF document up to 20 MB.",
      "Enter and confirm a strong password (12–64 characters) and optional document permission controls.",
      "Encrypt locally with AES-256 and download your protected PDF.",
    ],
    settingsInfo: [
      "AES-256 (PDF 2.0 / R6) encryption executed locally via QPDF WebAssembly.",
      "Built-in cryptographically random password generator.",
      "Optional permission controls for printing, copying, annotating, and modifying.",
    ],
    useCases: [
      "Securing contracts, financial statements, medical records, and IDs before emailing.",
      "Restricting unauthorized copying or editing on distributed PDF reports.",
    ],
    outputQualityInfo:
      "Encryption secures the PDF container without altering page layout, text sharpness, or embedded images.",
    securityPrivacyInfo:
      "AES-256 encryption executes locally in your browser inside the ad-free workspace. Neither your PDF nor your password ever leaves your device.",
    benefits: [
      "Strong AES-256 Revision 6 encryption in-browser.",
      "Built-in password generator and optional permission controls.",
      "No account, no upload, and no watermarks.",
    ],
    faqs: [
      {
        question: "What encryption standard does Protect PDF use?",
        answer:
          "Protect PDF uses AES-256 (PDF 2.0 / Revision 6) encryption locally in your browser via QPDF WebAssembly.",
      },
      {
        question: "Can PDFToolkit recover my password if I forget it?",
        answer:
          "No. Because encryption runs locally and passwords are never stored or transmitted, you must save your password securely.",
      },
    ],
  },
};

export const TOOL_SEO_REGISTRY: readonly ToolSeoRegistryEntry[] = TOOL_REGISTRY.map(
  (tool) => {
    const content = VERIFIED_TOOL_SEO_CONTENT[tool.id];
    const indexable = isToolEnabledForRelease(tool);
    return {
      toolId: tool.id,
      slug: tool.slug,
      seoTitle: tool.seoTitle,
      metaDescription: tool.seoDescription,
      h1: content?.h1 ?? tool.name,
      primaryKeyword: content?.primaryKeyword ?? tool.name.toLowerCase(),
      secondaryKeywords: content?.secondaryKeywords ?? tool.keywords.slice(0, 3),
      longTailKeywords: content?.longTailKeywords ?? tool.keywords,
      searchIntent: "transactional",
      canonicalUrl: `${DOMAIN_CONFIG.canonicalOrigin}/${tool.slug}/`,
      ogTitle: tool.seoTitle,
      ogDescription: tool.seoDescription,
      ogImage: `/og/${tool.slug}.png`,
      faqs: content?.faqs ?? [],
      relatedTools: tool.relatedTools,
      implementationStatus: tool.status,
      verificationStatus: tool.verificationStatus ?? "pending",
      indexingEligibility: indexable,
      lastModified: LAST_MEANINGFUL_SEO_UPDATE,
    };
  }
);

export function getToolSeoEntry(
  toolId: string
): ToolSeoRegistryEntry | undefined {
  return TOOL_SEO_REGISTRY.find((entry) => entry.toolId === toolId);
}

export function getIndexableToolSeoEntries(): readonly ToolSeoRegistryEntry[] {
  return TOOL_SEO_REGISTRY.filter((entry) => entry.indexingEligibility);
}

export function getVerifiedToolSeoContent(
  toolId: string
): VerifiedToolSeoContent | undefined {
  return VERIFIED_TOOL_SEO_CONTENT[toolId];
}
