export interface GuideSection {
  readonly heading: string;
  readonly paragraphs: readonly string[];
  readonly bullets?: readonly string[];
}

export interface SeoGuideOutline {
  readonly slug: string;
  readonly title: string;
  readonly h1: string;
  readonly metaDescription: string;
  readonly primaryKeyword: string;
  readonly targetToolIds: readonly string[];
  readonly targetPresetSlugs?: readonly string[];
  readonly status: "planned" | "published";
  readonly publishedDate: string;
  readonly modifiedDate: string;
  readonly outline: readonly string[];
  readonly intro: string;
  readonly sections: readonly GuideSection[];
}

export const SEO_GUIDE_STRUCTURE: readonly SeoGuideOutline[] = [
  {
    slug: "how-to-merge-pdf-files",
    title: "How to Merge Multiple PDF Files into One | PDFToolkit",
    h1: "How to Merge Multiple PDF Files into One",
    metaDescription:
      "Step-by-step guide to combining and reordering multiple PDF files into one clean document in your browser without registration.",
    primaryKeyword: "how to merge pdf files",
    targetToolIds: ["merge-pdf", "organize-pdf", "add-page-numbers"],
    status: "published",
    publishedDate: "2026-12-13",
    modifiedDate: "2026-12-13",
    outline: [
      "When to combine PDFs into one file",
      "How to merge and reorder PDFs step by step",
      "Adding page numbers and cleaning up after merging",
    ],
    intro:
      "Sending five separate PDF attachments looks messy and often breaks online form rules that accept only one file. Combining your PDFs in order takes less than a minute directly in your browser.",
    sections: [
      {
        heading: "1. Prepare your files before merging",
        paragraphs: [
          "Gather all the PDFs you want to combine—such as a resume, cover letter, certificates, or monthly invoices. If any document is password-protected, unlock it first using your authorized password so pages can be copied cleanly.",
          "Check desktop and mobile limits before starting: PDFToolkit supports up to 10 files per batch on desktop (up to 20 MB per file, 50 MB batch total, and 300 combined pages).",
        ],
      },
      {
        heading: "2. Combine and reorder PDFs step by step",
        paragraphs: [
          "Open Merge PDF and select two or more PDF documents from your device. Every file appears in an ordered list inside the ad-free workspace.",
        ],
        bullets: [
          "Drag and drop files (or use the move up/down buttons) to set the exact reading order.",
          "Optionally specify custom page ranges per file if you only need certain pages.",
          "Give your combined output a clear filename, then click Merge PDF and download.",
        ],
      },
      {
        heading: "3. Polish your merged document",
        paragraphs: [
          "If the combined PDF has sideways scans or needs continuous pagination, open Rotate PDF or Add Page Numbers next. Need to meet a tight portal file size cap? Run Compress PDF on your merged output.",
        ],
      },
    ],
  },
  {
    slug: "how-to-compress-pdf-without-losing-quality",
    title: "How to Compress a PDF Without Losing Too Much Quality | PDFToolkit",
    h1: "How to Compress a PDF Without Losing Too Much Quality",
    metaDescription:
      "Learn how to shrink PDF file sizes while keeping text sharp and images readable using browser-based QPDF compression.",
    primaryKeyword: "compress pdf without losing quality",
    targetToolIds: ["compress-pdf", "remove-pdf-pages"],
    targetPresetSlugs: ["compress-pdf-to-500kb", "compress-pdf-to-1mb"],
    status: "published",
    publishedDate: "2026-12-13",
    modifiedDate: "2026-12-13",
    outline: [
      "What makes a PDF file large",
      "Choosing the right compression preset",
      "Checking readability before sharing",
    ],
    intro:
      "Large PDFs fail email uploads and waste bandwidth, yet over-compressing scans can leave text unreadable. Understanding how PDF compression works lets you shrink files cleanly without sacrificing clarity.",
    sections: [
      {
        heading: "1. Why PDFs grow so large",
        paragraphs: [
          "Digital text and vector shapes take very little space. Most multi-megabyte PDFs are bloated by unoptimized embedded photos, uncompressed object streams, duplicate fonts, or high-DPI scanned pages.",
        ],
      },
      {
        heading: "2. Pick the right mode for your document",
        paragraphs: [
          "In PDFToolkit's Compress PDF workspace, you can pick between quality presets or an exact KB/MB target size:",
        ],
        bullets: [
          "Maximum Quality or Recommended: Best for text reports, e-books, and client proposals where typography must remain razor sharp.",
          "500 KB or 1 MB Target Size: Ideal when portals cap file sizes but you still want clean illustrations.",
          "Maximum Compression or 100–200 KB Target: Useful for strict online application portals when smaller image DPI is acceptable.",
        ],
      },
      {
        heading: "3. Remove extra pages before lowering quality",
        paragraphs: [
          "Before crushing image quality, check whether your PDF has blank or unnecessary pages. Deleting extra pages with Remove PDF Pages often cuts file size immediately with zero quality loss.",
        ],
      },
    ],
  },
  {
    slug: "how-to-reduce-pdf-size-for-email",
    title: "How to Reduce PDF File Size for Email | PDFToolkit",
    h1: "How to Reduce PDF File Size for Email",
    metaDescription:
      "Shrink oversized PDF attachments to fit 5 MB, 10 MB, or 20 MB email limits quickly in your browser.",
    primaryKeyword: "reduce pdf size for email",
    targetToolIds: ["compress-pdf", "split-pdf"],
    targetPresetSlugs: ["compress-pdf-to-5mb", "compress-pdf-to-2mb", "compress-pdf-to-1mb"],
    status: "published",
    publishedDate: "2026-12-13",
    modifiedDate: "2026-12-13",
    outline: [
      "Common email attachment limits",
      "Choosing 1 MB, 2 MB, or 5 MB compression",
      "Splitting very large documents into parts",
    ],
    intro:
      "Many corporate mail servers reject attachments larger than 5 MB or 10 MB even when webmail advertises higher limits. Compressing your PDF first prevents bounced emails and speeds up mobile downloads for recipients.",
    sections: [
      {
        heading: "1. Know typical email attachment caps",
        paragraphs: [
          "Consumer webmail providers often allow 20–25 MB per message, while corporate and government gateways frequently block anything over 5–10 MB after Base64 encoding overhead.",
        ],
      },
      {
        heading: "2. Use a target size preset",
        paragraphs: [
          "Aiming for 1 MB, 2 MB, or 5 MB gives comfortable headroom below most mail server caps while preserving high image quality. Open Compress PDF, choose a target preset, and inspect the Compression Details summary before sending.",
        ],
      },
      {
        heading: "3. Split very long documents when needed",
        paragraphs: [
          "If a 150-page scan remains above 10 MB even after Maximum Compression, use Split PDF to divide the document into two or three smaller chapter PDFs and send them cleanly.",
        ],
      },
    ],
  },
  {
    slug: "how-to-compress-pdf-to-100kb",
    title: "How to Compress PDF to 100KB for Online Forms | PDFToolkit",
    h1: "How to Compress PDF to 100KB for Online Forms",
    metaDescription:
      "Practical steps to compress resumes, forms, and single-page certificates toward 100 KB for strict portal uploads.",
    primaryKeyword: "compress pdf to 100kb",
    targetToolIds: ["compress-pdf", "remove-pdf-pages"],
    targetPresetSlugs: ["compress-pdf-to-100kb", "compress-pdf-to-50kb"],
    status: "published",
    publishedDate: "2026-12-13",
    modifiedDate: "2026-12-13",
    outline: [
      "Why online forms set 100 KB caps",
      "Steps to compress toward 100 KB",
      "What to do when scanned PDFs exceed 100 KB",
    ],
    intro:
      "Scholarship, government, and exam portals frequently set a strict 100 KB maximum on PDF uploads. Reaching that target cleanly requires both smart compression and keeping unnecessary pages out of your document.",
    sections: [
      {
        heading: "1. Start with the 100 KB target preset",
        paragraphs: [
          "Open the Compress PDF to 100 KB page and launch the workspace. The target size is pre-configured to 100 KB so QPDF WebAssembly and iterative image optimization work automatically toward that limit.",
        ],
      },
      {
        heading: "2. Keep page count minimal",
        paragraphs: [
          "A single-page digital resume usually hits under 100 KB effortlessly with sharp vector text. A 5-page high-resolution scan, however, may hit a practical floor above 100 KB. Remove extra cover pages first with Remove PDF Pages or split multi-page records if the portal accepts separate uploads.",
        ],
      },
    ],
  },
  {
    slug: "how-to-compress-pdf-to-200kb",
    title: "How to Compress a PDF to 200 KB Online Free | PDFToolkit",
    h1: "How to Compress a PDF to 200 KB",
    metaDescription:
      "Learn how to reduce a PDF file toward 200 KB for job portals and application forms while keeping text readable.",
    primaryKeyword: "how to compress a pdf to 200 kb",
    targetToolIds: ["compress-pdf", "split-pdf"],
    targetPresetSlugs: ["compress-pdf-to-200kb", "compress-pdf-to-300kb"],
    status: "published",
    publishedDate: "2026-12-13",
    modifiedDate: "2026-12-13",
    outline: [
      "Why portals enforce 200 KB PDF upload limits",
      "Using the 200 KB preset in PDFToolkit",
      "Local WebAssembly compression privacy",
    ],
    intro:
      "200 KB is one of the most common upload limits across job portals, university applications, and verification forms. It gives enough room for 1–3 readable pages when properly optimized.",
    sections: [
      {
        heading: "1. Compress directly toward 200 KB",
        paragraphs: [
          "Open Compress PDF to 200 KB, select your document, and run compression. PDFToolkit checks the file locally via QPDF WebAssembly, reports original vs compressed bytes, and tells you transparently whether the 200 KB goal was reached.",
        ],
      },
      {
        heading: "2. Keep sensitive records on your device",
        paragraphs: [
          "Because job resumes, transcripts, and identity documents contain personal information, local browser processing ensures none of your files are uploaded to external storage servers.",
        ],
      },
    ],
  },
  {
    slug: "how-to-convert-jpg-to-pdf-on-mobile",
    title: "How to Convert JPG Images to PDF on Mobile | PDFToolkit",
    h1: "How to Convert JPG Images to PDF on Mobile",
    metaDescription:
      "Turn smartphone JPG photos of receipts, notes, or forms into one ordered A4 or Letter PDF right in your mobile browser.",
    primaryKeyword: "jpg to pdf on mobile",
    targetToolIds: ["jpg-to-pdf", "compress-pdf"],
    status: "published",
    publishedDate: "2026-12-13",
    modifiedDate: "2026-12-13",
    outline: [
      "Selecting multiple photos on Android or iPhone",
      "Setting page order, size, and margins",
      "Compressing the exported PDF if needed",
    ],
    intro:
      "You do not need to install a bulky scanner app to turn phone photos into a PDF. Using JPG to PDF in your mobile browser, you can combine multiple pictures into an A4 or Letter PDF in seconds.",
    sections: [
      {
        heading: "1. Select and order your JPG photos",
        paragraphs: [
          "Open JPG to PDF on your phone, tap Select JPG images, and pick one or more photos from your gallery. Drag or move photos into page order—PDFToolkit honors camera EXIF rotation automatically so upright photos stay upright.",
        ],
      },
      {
        heading: "2. Pick A4, Letter, or Fit-to-image",
        paragraphs: [
          "Choose A4 or Letter if you are submitting forms or printing, or pick Fit-to-image to match each page strictly to its photo dimensions. Need a smaller file afterward? Send the generated PDF straight to Compress PDF.",
        ],
      },
    ],
  },
  {
    slug: "how-to-convert-pdf-to-jpg",
    title: "How to Convert PDF to JPG on Windows and Mac | PDFToolkit",
    h1: "How to Convert PDF to JPG on Windows and Mac",
    metaDescription:
      "Export any PDF page as a crisp JPG image on Windows, Mac, Linux, or mobile using your browser.",
    primaryKeyword: "convert pdf to jpg",
    targetToolIds: ["pdf-to-jpg", "pdf-to-png"],
    status: "published",
    publishedDate: "2026-12-13",
    modifiedDate: "2026-12-13",
    outline: [
      "Choosing DPI and JPG quality",
      "Exporting single pages vs ZIP archives",
      "When to use PNG instead",
    ],
    intro:
      "Because PDFToolkit renders PDFs directly in your browser using PDF.js, the exact same workflow converts PDFs to JPG on Windows, macOS, Chromebooks, and phones without installing desktop software.",
    sections: [
      {
        heading: "1. Choose DPI resolution and quality",
        paragraphs: [
          "Open PDF to JPG, select your document, and adjust DPI (72–300 DPI) and JPG quality (10%–100%). The default 150 DPI and 85% quality works great for screen sharing; pick 200–300 DPI for print-quality slides or dense text.",
        ],
      },
      {
        heading: "2. Download individual pages or a ZIP bundle",
        paragraphs: [
          "Need just page 3? Enter page 3 in the page range field to download a single `.jpg` file directly. Exporting multiple pages packages every JPG cleanly into a `.zip` archive.",
        ],
      },
    ],
  },
  {
    slug: "how-to-split-pdf-into-separate-pages",
    title: "How to Split a PDF into Separate Pages | PDFToolkit",
    h1: "How to Split a PDF into Separate Pages",
    metaDescription:
      "Divide a multi-page PDF into individual single-page PDFs or custom page-range files in seconds.",
    primaryKeyword: "split pdf into separate pages",
    targetToolIds: ["split-pdf", "extract-pdf-pages"],
    status: "published",
    publishedDate: "2026-12-13",
    modifiedDate: "2026-12-13",
    outline: [
      "Splitting every page vs custom ranges",
      "Downloading results as a ZIP",
    ],
    intro:
      "When a single PDF contains ten invoices, multiple certificates, or full book chapters, splitting it into separate files makes organizing and sharing effortless.",
    sections: [
      {
        heading: "1. Pick the split mode that matches your task",
        paragraphs: [
          "Open Split PDF and select your file. Choose Every Page to save each page as its own standalone PDF, Fixed Interval to split every N pages, or Custom Ranges (such as 1-3, 4-8) to group specific sections.",
        ],
      },
      {
        heading: "2. Save your separated PDFs cleanly",
        paragraphs: [
          "Multi-file outputs are packaged into a single ZIP file with structural PDF validation on every page, preserving original text and resolution.",
        ],
      },
    ],
  },
  {
    slug: "how-to-remove-pages-from-pdf",
    title: "How to Remove Unwanted Pages from a PDF | PDFToolkit",
    h1: "How to Remove Unwanted Pages from a PDF",
    metaDescription:
      "Delete blank, duplicate, or confidential pages from a PDF visually or by range without losing formatting.",
    primaryKeyword: "remove pages from pdf",
    targetToolIds: ["remove-pdf-pages", "organize-pdf"],
    status: "published",
    publishedDate: "2026-12-13",
    modifiedDate: "2026-12-13",
    outline: [
      "Spotting blank or unwanted pages visually",
      "Deleting pages safely in-browser",
    ],
    intro:
      "Exported reports and duplex scans frequently include blank separator sheets or cover pages you do not want to send. Removing those pages takes seconds without regenerating the source document.",
    sections: [
      {
        heading: "1. Select pages visually or by range",
        paragraphs: [
          "Open Remove PDF Pages and load your file. Click unwanted page thumbnails directly in the preview grid or type page ranges like 1, 4-6 to mark them for removal.",
        ],
      },
      {
        heading: "2. Download a clean copy",
        paragraphs: [
          "Your original file stays untouched on your device, and all kept pages retain their exact fonts, hyperlinks, and image sharpness.",
        ],
      },
    ],
  },
  {
    slug: "how-to-extract-pdf-pages",
    title: "How to Extract Selected Pages from a PDF | PDFToolkit",
    h1: "How to Extract Selected Pages from a PDF",
    metaDescription:
      "Save only the specific pages you need from a lengthy PDF into a brand-new PDF document.",
    primaryKeyword: "extract pdf pages",
    targetToolIds: ["extract-pdf-pages", "split-pdf"],
    status: "published",
    publishedDate: "2026-12-13",
    modifiedDate: "2026-12-13",
    outline: [
      "Extracting a single page vs multiple pages",
      "Keeping fonts and links intact",
    ],
    intro:
      "Instead of sending a 60-page contract when someone only needs the 2-page summary or signature sheet, extract just those pages into a focused PDF.",
    sections: [
      {
        heading: "1. Pick the pages to keep",
        paragraphs: [
          "Open Extract PDF Pages, select the page thumbnails you want, or enter a range like 2-4, 9. Choose whether to save them together as one PDF or as separate individual files.",
        ],
      },
      {
        heading: "2. Original file stays private and intact",
        paragraphs: [
          "Extraction copies pages structurally inside your browser without uploading the rest of your sensitive document.",
        ],
      },
    ],
  },
  {
    slug: "how-to-rotate-and-save-pdf",
    title: "How to Rotate a PDF and Save It Permanently | PDFToolkit",
    h1: "How to Rotate a PDF and Save It Permanently",
    metaDescription:
      "Fix sideways or upside-down PDF pages by 90, 180, or 270 degrees and save the orientation permanently.",
    primaryKeyword: "rotate and save pdf",
    targetToolIds: ["rotate-pdf", "organize-pdf"],
    status: "published",
    publishedDate: "2026-12-13",
    modifiedDate: "2026-12-13",
    outline: [
      "Why viewer rotation does not save permanently",
      "Rotating one page vs all pages",
    ],
    intro:
      "Rotating a PDF inside a browser viewer only turns it temporarily for your current screen. To fix sideways scans permanently for every recipient, save the updated rotation into the PDF file itself.",
    sections: [
      {
        heading: "1. Rotate individual pages or the whole file",
        paragraphs: [
          "Open Rotate PDF and upload your document into the browser workspace. Rotate every page together or click individual thumbnails to fix only the pages that scanned sideways.",
        ],
      },
      {
        heading: "2. Zero quality loss",
        paragraphs: [
          "Rotation updates the PDF's structural orientation metadata rather than re-rasterizing pages, so text stays sharp and file size barely changes.",
        ],
      },
    ],
  },
  {
    slug: "how-to-rearrange-pdf-pages",
    title: "How to Rearrange PDF Pages Online | PDFToolkit",
    h1: "How to Rearrange PDF Pages Online",
    metaDescription:
      "Reorder, sort, rotate, duplicate, and clean up PDF pages visually with drag-and-drop controls.",
    primaryKeyword: "rearrange pdf pages",
    targetToolIds: ["organize-pdf", "merge-pdf"],
    status: "published",
    publishedDate: "2026-12-13",
    modifiedDate: "2026-12-13",
    outline: [
      "Sorting out-of-order pages visually",
      "Rotating and duplicating while organizing",
    ],
    intro:
      "When pages are scanned out of sequence or an appendix lands in the wrong place, visual thumbnail sorting lets you fix page order in seconds.",
    sections: [
      {
        heading: "1. Drag thumbnails or use accessible move buttons",
        paragraphs: [
          "Open Organize PDF to inspect all page thumbnails. Drag pages into their proper sequence on desktop or mobile, or use keyboard/arrow controls for precision.",
        ],
      },
      {
        heading: "2. Rotate, duplicate, or delete in one pass",
        paragraphs: [
          "Each page tile also lets you rotate 90°, duplicate a page, or delete an unwanted sheet before clicking Save PDF.",
        ],
      },
    ],
  },
  {
    slug: "how-to-password-protect-pdf",
    title: "How to Password Protect a PDF File | PDFToolkit",
    h1: "How to Password Protect a PDF File",
    metaDescription:
      "Lock confidential PDFs with strong AES-256 encryption locally in your browser without exposing passwords.",
    primaryKeyword: "password protect pdf",
    targetToolIds: ["protect-pdf", "unlock-pdf"],
    status: "published",
    publishedDate: "2026-12-13",
    modifiedDate: "2026-12-13",
    outline: [
      "When to encrypt a PDF before sharing",
      "Choosing strong AES-256 passwords",
    ],
    intro:
      "Before emailing tax returns, contracts, payroll files, or identity scans, adding an open password prevents casual unauthorized viewing if a message is forwarded or intercepted.",
    sections: [
      {
        heading: "1. Encrypt locally with AES-256 Revision 6",
        paragraphs: [
          "Open Protect PDF, select your file, and enter a 12–64 character password (or generate a strong random password with one click). You can also restrict printing, copying, or editing.",
        ],
      },
      {
        heading: "2. Why client-side encryption matters",
        paragraphs: [
          "QPDF WebAssembly runs inside your ad-free browser workspace so neither your document nor your password is ever sent over the network. Always store a copy of your password safely—it cannot be recovered if lost.",
        ],
      },
    ],
  },
  {
    slug: "how-to-remove-pdf-password",
    title: "How to Remove a Known Password from a PDF | PDFToolkit",
    h1: "How to Remove a Known Password from a PDF",
    metaDescription:
      "Decrypt password-protected PDFs you own or have permission to access so you can print, merge, or archive them easily.",
    primaryKeyword: "remove pdf password",
    targetToolIds: ["unlock-pdf", "protect-pdf"],
    status: "published",
    publishedDate: "2026-12-13",
    modifiedDate: "2026-12-13",
    outline: [
      "Authorized decryption vs password cracking",
      "Unlocking locally in your browser",
    ],
    intro:
      "Bank statements, utility bills, and payslips often require typing a password every time you open them. Removing the known password makes personal archiving and merging much simpler.",
    sections: [
      {
        heading: "1. Enter your authorized password locally",
        paragraphs: [
          "Open Unlock PDF, select the encrypted file, enter the valid open password, and confirm that you are authorized to remove protection. PDFToolkit decrypts the file locally via QPDF WebAssembly.",
        ],
      },
      {
        heading: "2. Honest limits",
        paragraphs: [
          "PDFToolkit never attempts unauthorized password cracking and does not bypass DRM or certificate-based encryption.",
        ],
      },
    ],
  },
  {
    slug: "pdf-vs-jpg",
    title: "PDF vs JPG: Which File Format Should You Use? | PDFToolkit",
    h1: "PDF vs JPG: Which File Format Should You Use?",
    metaDescription:
      "Compare PDF and JPG formats for forms, photos, resumes, and printing—and convert cleanly between them.",
    primaryKeyword: "pdf vs jpg",
    targetToolIds: ["pdf-to-jpg", "jpg-to-pdf"],
    status: "published",
    publishedDate: "2026-12-13",
    modifiedDate: "2026-12-13",
    outline: [
      "Key differences between PDF and JPG",
      "When to use PDF vs JPG",
      "Converting between both formats",
    ],
    intro:
      "Choosing between PDF and JPG comes down to whether you are sharing multi-page documents with selectable text or single-frame photos.",
    sections: [
      {
        heading: "1. When PDF is the right choice",
        paragraphs: [
          "Use PDF for resumes, contracts, multi-page reports, and official forms. PDFs preserve vector text sharpness at any zoom level, bundle multiple pages into one file, and support password encryption.",
        ],
      },
      {
        heading: "2. When JPG is the right choice",
        paragraphs: [
          "Use JPG when embedding a single page preview into a website, social post, or portal field that only accepts photo uploads. You can move cleanly between formats anytime using PDF to JPG or JPG to PDF.",
        ],
      },
    ],
  },
  {
    slug: "pdf-vs-png",
    title: "PDF vs PNG: Differences and Best Uses | PDFToolkit",
    h1: "PDF vs PNG: Differences and Best Uses",
    metaDescription:
      "Understand when to export PDF pages as lossless PNG images or combine PNG screenshots into a PDF.",
    primaryKeyword: "pdf vs png",
    targetToolIds: ["pdf-to-png", "png-to-pdf"],
    status: "published",
    publishedDate: "2026-12-13",
    modifiedDate: "2026-12-13",
    outline: [
      "Lossless raster PNG vs multi-page vector PDF",
      "Best uses for each format",
    ],
    intro:
      "Both PDF and PNG keep text and diagrams crisp, but they serve different workflows. Knowing when to use each avoids blurry exports and oversized files.",
    sections: [
      {
        heading: "1. PNG for lossless single-image assets",
        paragraphs: [
          "PNG excels for UI screenshots, software diagrams, charts, and transparent logos embedded into web pages or slide decks. Use PDF to PNG at 150–300 DPI when you need crisp raster images without JPEG compression halos.",
        ],
      },
      {
        heading: "2. PDF for printable multi-page packets",
        paragraphs: [
          "When you have five or ten PNG screenshots to share as one review document, combine them with PNG to PDF so recipients can scroll and print a single file.",
        ],
      },
    ],
  },
  {
    slug: "how-to-convert-multiple-images-to-pdf",
    title: "How to Convert Multiple Images into One PDF | PDFToolkit",
    h1: "How to Convert Multiple Images into One PDF",
    metaDescription:
      "Combine multiple JPG or PNG images into a single ordered PDF with matching page sizes and margins.",
    primaryKeyword: "multiple images to pdf",
    targetToolIds: ["jpg-to-pdf", "png-to-pdf", "merge-pdf"],
    status: "published",
    publishedDate: "2026-12-13",
    modifiedDate: "2026-12-13",
    outline: [
      "Choosing JPG to PDF vs PNG to PDF",
      "Ordering images and mixing formats",
    ],
    intro:
      "Combining multiple scanned photos or screenshots into a single PDF is much cleaner than sending a folder of loose image files.",
    sections: [
      {
        heading: "1. Combine batches of JPGs or PNGs",
        paragraphs: [
          "Use JPG to PDF for camera photos and JPEG scans, or PNG to PDF for screenshots and diagrams. Select up to 10 images per batch on desktop, arrange their order, and pick A4, Letter, or Fit-to-image.",
        ],
      },
      {
        heading: "2. Need to mix JPGs and PNGs together?",
        paragraphs: [
          "Convert your JPG set to one PDF and your PNG set to a second PDF, then join both cleanly with Merge PDF.",
        ],
      },
    ],
  },
  {
    slug: "how-to-prepare-pdf-for-online-applications",
    title: "How to Prepare PDF Documents for Online Applications | PDFToolkit",
    h1: "How to Prepare PDF Documents for Online Applications",
    metaDescription:
      "Convert scanned photos, merge certificates in order, and compress your final PDF to fit 100 KB or 200 KB application portal rules.",
    primaryKeyword: "pdf for online application",
    targetToolIds: ["jpg-to-pdf", "merge-pdf", "compress-pdf"],
    targetPresetSlugs: ["compress-pdf-to-200kb", "compress-pdf-to-100kb"],
    status: "published",
    publishedDate: "2026-12-13",
    modifiedDate: "2026-12-13",
    outline: [
      "Converting phone scans to PDF",
      "Merging and rotating pages cleanly",
      "Compressing to portal KB targets",
    ],
    intro:
      "Online job, university, and government portals are strict about file format, page orientation, and KB limits. Following a simple three-tool workflow avoids upload errors.",
    sections: [
      {
        heading: "1. Convert photos and organize pages",
        paragraphs: [
          "Turn mobile photos of documents into PDFs with JPG to PDF, combine everything in the requested order with Merge PDF, and fix any sideways pages with Rotate PDF.",
        ],
      },
      {
        heading: "2. Match the portal's KB cap",
        paragraphs: [
          "Use Compress PDF to 200 KB or Compress PDF to 100 KB depending on the portal rule, then open the downloaded file locally to verify every stamp and text line is readable before uploading.",
        ],
      },
    ],
  },
  {
    slug: "how-to-add-page-numbers-to-pdf",
    title: "How to Add Page Numbers to a PDF | PDFToolkit",
    h1: "How to Add Page Numbers to a PDF",
    metaDescription:
      "Insert customizable header or footer page numbers onto PDF documents with your choice of format and starting number.",
    primaryKeyword: "add page numbers to pdf",
    targetToolIds: ["add-page-numbers", "merge-pdf", "organize-pdf"],
    status: "published",
    publishedDate: "2026-12-13",
    modifiedDate: "2026-12-13",
    outline: [
      "Choosing placement and format",
      "Numbering after merging multiple files",
    ],
    intro:
      "When you merge multiple reports or print an academic submission, adding consistent page numbers helps readers reference sections effortlessly.",
    sections: [
      {
        heading: "1. Configure placement, format, and starting page",
        paragraphs: [
          "Open Add Page Numbers and pick top or bottom alignment (left, center, or right), numbering style (1, Page 1, or Page 1 of N), font size, margin, and starting number.",
        ],
      },
      {
        heading: "2. Clean vector numbering",
        paragraphs: [
          "Numbers are stamped as crisp vector text directly on your pages inside your browser without altering existing document fonts or images.",
        ],
      },
    ],
  },
  {
    slug: "how-to-create-searchable-pdf-from-scanned-documents",
    title: "How to Create a Searchable PDF from Scanned Documents | PDFToolkit",
    h1: "How to Create a Searchable PDF from Scanned Documents",
    metaDescription:
      "OCR guide planned for when browser-ready optical character recognition becomes available on PDFToolkit.",
    primaryKeyword: "searchable pdf",
    targetToolIds: ["compress-pdf", "organize-pdf"],
    status: "planned",
    publishedDate: "2026-12-13",
    modifiedDate: "2026-12-13",
    outline: [
      "Why scanned PDFs need OCR to become searchable",
      "Planned OCR PDF support on PDFToolkit",
    ],
    intro: "Planned guide for OCR PDF once implemented.",
    sections: [],
  },
];

export function getPublishedGuides(): readonly SeoGuideOutline[] {
  return SEO_GUIDE_STRUCTURE.filter((g) => g.status === "published");
}

export function getGuideBySlug(slug: string): SeoGuideOutline | undefined {
  return SEO_GUIDE_STRUCTURE.find(
    (g) => g.slug === slug && g.status === "published"
  );
}
