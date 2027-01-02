export interface GuideSection {
  readonly heading: string;
  readonly paragraphs: readonly string[];
  readonly bullets?: readonly string[];
  readonly source?: { label: string; href: string };
}

export interface SeoGuideOutline {
  readonly slug: string;
  readonly title: string;
  readonly h1: string;
  readonly metaDescription: string;
  readonly primaryKeyword: string;
  readonly targetToolIds: readonly string[];
  readonly targetPresetSlugs?: readonly string[];
  readonly image?: string;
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
    targetPresetSlugs: [
      "compress-pdf-to-5mb",
      "compress-pdf-to-2mb",
      "compress-pdf-to-1mb",
    ],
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
    title: "PDF Still Over 100 KB? How to Reduce It for Online Forms",
    h1: "How to get a PDF under 100 KB for an online form",
    metaDescription:
      "If a portal rejects your PDF, check its size in bytes, reduce scanned pages and verify the text before submitting your application.",
    primaryKeyword: "how to reduce pdf size below 100 kb",
    targetToolIds: ["compress-pdf", "remove-pdf-pages"],
    targetPresetSlugs: ["compress-pdf-to-100kb", "compress-pdf-to-50kb"],
    status: "published",
    publishedDate: "2026-12-13",
    modifiedDate: "2026-12-28",
    outline: [
      "Check the upload limit",
      "Start from the original document",
      "Check the saved PDF",
    ],
    intro:
      "A file shown as 100 KB can still exceed a portal’s limit. A rounded size can hide a few extra bytes. Check the saved file first, then decide whether you need another compression pass.",
    sections: [
      {
        heading: "1. Check the upload limit",
        paragraphs: [
          "PDFToolkit uses 100,000 bytes for its 100 KB target. If a form asks for less than 100 KB, a file of exactly 100,000 bytes may fail. Try a custom target of 95 KB to leave a little room. Check for a minimum size too.",
        ],
      },
      {
        heading: "2. Start from the original document",
        paragraphs: [
          "For a résumé or typed form, export a PDF from the editor. A screenshot turns each letter into pixels and can make the document harder to shrink. For a scanned certificate, crop the desk and shadows around the paper without cutting off any seals.",
          "Choose the 100 KB preset, select your original PDF and confirm compression. If several scans still exceed the limit, split them only when the portal allows separate files.",
        ],
      },
      {
        heading: "3. Check the saved PDF",
        paragraphs: [
          "Compare the result with the limit, then reopen the download. Verify the page count, zoom in on your name and registration number, and check signatures and stamps. If details are missing, go back to the original instead of compressing a blurry copy again.",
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
          "Open Protect PDF, select your file, and enter a 8–64 character password (or generate a strong random password with one click). You can also restrict printing, copying, or editing.",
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
    targetPresetSlugs: [
      "compress-pdf-to-200kb",
      "compress-pdf-to-100kb",
      "compress-pdf-to-50kb",
    ],
    status: "published",
    publishedDate: "2026-12-13",
    modifiedDate: "2026-12-21",
    outline: [
      "Converting phone scans to PDF",
      "Merging and rotating pages cleanly",
      "Compressing to portal KB targets",
    ],
    intro:
      "Online job, university, and government portals are strict about file format, page orientation, and KB limits. Read the current notice for each field before converting a document.",
    sections: [
      {
        heading: "An Indian exam example: a marksheet with two limits",
        paragraphs: [
          "The written application instructions for JEE Main 2026 specified a PDF of 50–300 KB for the scanned Class 10 or equivalent marksheet. A clear 240 KB PDF was already in that range. A 35 KB result would fall below the minimum.",
          "For a larger scan, try 200 KB and inspect the downloaded marks, roll number and seals. If the result falls below the minimum, go back to the original and use lighter compression. Check the current portal for your application year.",
        ],
        source: {
          label:
            "JEE Main 2026 Information Bulletin, application instructions, Step 2 (PDF)",
          href: "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2025/10/202510311145384616.pdf",
        },
      },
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
    slug: "how-to-convert-pdf-to-png",
    title: "How to Convert PDF Pages to High-Quality PNG Images | PDFToolkit",
    h1: "How to Convert PDF Pages to High-Quality PNG Images",
    metaDescription:
      "Convert PDF pages to PNG, choose a resolution for the intended use, and check text and image detail before sharing the result.",
    primaryKeyword: "pdf to png high quality",
    targetToolIds: ["pdf-to-png", "pdf-to-jpg"],
    image: "/og/how-to-convert-pdf-to-png.webp",
    status: "published",
    publishedDate: "2026-12-16",
    modifiedDate: "2026-12-16",
    outline: [
      "Choose the pages you need",
      "Choose a resolution and inspect the result",
      "Download and use the PNG",
    ],
    intro:
      "Convert PDF pages to PNG when a website, slide deck, or design tool needs an image and the page contains small text or line art.",
    sections: [
      {
        heading: "Choose the pages you need",
        paragraphs: [
          "Open PDF to PNG, select the PDF, then enter the page range if you only need part of the file. Keeping the page as a PDF is preferable when the recipient needs searchable or selectable text.",
        ],
      },
      {
        heading: "Choose a resolution and inspect the result",
        paragraphs: [
          "Start with the default resolution for screen viewing and increase it if small labels are hard to read. A higher DPI produces more pixels and larger downloads. Convert one representative page first when you are unsure.",
        ],
      },
      {
        heading: "Download and use the PNG",
        paragraphs: [
          "Open the downloaded image at its intended size. A diagram with fine text is a good candidate for PNG. For a page made mostly of photographs, compare the same page in PDF to JPG if file size matters.",
        ],
      },
    ],
  },
  {
    slug: "how-to-compress-a-scanned-pdf",
    title: "How to Compress a Scanned PDF and Keep Text Readable | PDFToolkit",
    h1: "How to Compress a Scanned PDF and Keep Text Readable",
    metaDescription:
      "Reduce the size of a scanned PDF by checking its pages, using compression settings, and comparing small print before uploading.",
    primaryKeyword: "compress scanned pdf",
    targetToolIds: ["compress-pdf", "remove-pdf-pages"],
    image: "/og/how-to-compress-a-scanned-pdf.webp",
    status: "published",
    publishedDate: "2026-12-16",
    modifiedDate: "2026-12-16",
    outline: [
      "Keep a clean original",
      "Try Recommended before a strict target",
      "Check the smallest print",
    ],
    intro:
      "A scanned PDF stores its pages as images. Reducing image detail can save space, so check the smallest text on each scan before submitting it.",
    sections: [
      {
        heading: "Keep a clean original",
        paragraphs: [
          "Save the original scan, check the upload cap, and remove blank or duplicate pages only if the recipient allows it. Scan the document again if critical text is already blurry.",
        ],
      },
      {
        heading: "Try Recommended before a strict target",
        paragraphs: [
          "Open Compress PDF, select the scan and run Recommended. If a portal requires a fixed limit, use Custom Target Size. The result reports the actual size and whether the target was reached.",
        ],
      },
      {
        heading: "Check the smallest print",
        paragraphs: [
          "Open the output and zoom in on dates, ID numbers and stamps. For instance, if a certificate is legible at 180 KB but unreadable at 100 KB, test a cleaner single-page scan or check whether the portal accepts a higher limit. Compression alone does not add searchable text.",
        ],
      },
    ],
  },
  {
    slug: "jpg-vs-png-vs-webp",
    title:
      "JPG vs PNG vs WebP: Which Image Format Should You Use? | PDFToolkit",
    h1: "JPG vs PNG vs WebP: Which Image Format Should You Use?",
    metaDescription:
      "Choose JPG, PNG or WebP for photos, screenshots and transparent graphics. Compare compatibility, file size and image detail.",
    primaryKeyword: "jpg vs png vs webp",
    targetToolIds: [
      "compress-image",
      "jpg-to-webp",
      "png-to-webp",
      "webp-to-jpg",
    ],
    image: "/og/jpg-vs-png-vs-webp.webp",
    status: "published",
    publishedDate: "2026-12-16",
    modifiedDate: "2026-12-16",
    outline: [
      "Send photos as JPG when compatibility matters",
      "Keep logos and screenshots in PNG when detail matters",
      "Test WebP for a website",
    ],
    intro:
      "Use JPG for widely compatible photos, PNG for crisp screenshots or lossless transparency, and WebP when the destination accepts it and smaller images are useful.",
    sections: [
      {
        heading: "Send photos as JPG when compatibility matters",
        paragraphs: [
          "JPG uses lossy compression and has no alpha transparency. It is a practical default for photos meant for older desktop applications or upload forms that list JPEG as a supported format.",
        ],
      },
      {
        heading: "Keep logos and screenshots in PNG when detail matters",
        paragraphs: [
          "PNG is lossless and supports transparency. It can be larger than JPG or lossy WebP. Compare a screenshot at its display size, especially around text and sharp lines.",
        ],
      },
      {
        heading: "Test WebP for a website",
        paragraphs: [
          "Convert a copy in JPG to WebP or PNG to WebP and compare bytes and appearance. Check the publishing system accepts WebP. Converting a blurry JPG to PNG keeps the current image pixels and cannot restore missing detail.",
        ],
      },
    ],
  },
  {
    slug: "how-to-compress-images-in-your-browser",
    title: "How to Compress Images Without Installing Software | PDFToolkit",
    h1: "How to Compress Images Without Installing Software",
    metaDescription:
      "Make JPG, PNG and WebP files smaller in your browser. Compare quality and target-size settings and check the exported image.",
    primaryKeyword: "how to compress images online",
    targetToolIds: ["compress-image", "resize-image", "jpg-to-webp"],
    targetPresetSlugs: ["compress-image-to-50kb", "resize-image-by-kb"],
    image: "/og/how-to-compress-images-in-your-browser.webp",
    status: "published",
    publishedDate: "2026-12-16",
    modifiedDate: "2026-12-21",
    outline: [
      "Identify the real limit",
      "Choose quality or a file-size target",
      "Compare the downloaded copy",
    ],
    intro:
      "Compress a copy of the image, then check its file size and appearance at the actual size you intend to display or upload.",
    sections: [
      {
        heading: "Identify the real limit",
        paragraphs: [
          "Check whether the destination expects a byte limit, pixel dimensions or both. If a profile photo can be 800 pixels wide, resizing a 4,000-pixel source first can make compression easier.",
        ],
      },
      {
        heading: "Choose quality or a file-size target",
        paragraphs: [
          "Open Compress Image and start with Recommended. Try a quality adjustment when you want to control appearance, or select Target Size for a form with a maximum KB or MB. The source image and output format influence the result.",
        ],
      },
      {
        heading: "Compare the downloaded copy",
        paragraphs: [
          "Look for blurry text, halos and lost transparency. For a product photo with a transparent background, compare supported PNG or WebP outputs before sending the final file.",
        ],
      },
    ],
  },
  {
    slug: "how-to-resize-images-to-pixel-dimensions",
    title: "How to Resize an Image to Specific Pixel Dimensions | PDFToolkit",
    h1: "How to Resize an Image to Specific Pixel Dimensions",
    metaDescription:
      "Set an image width or height in pixels, keep its proportions, and use cropping when a form requires an exact aspect ratio.",
    primaryKeyword: "resize image to specific pixels",
    targetToolIds: ["resize-image", "crop-image", "compress-image"],
    targetPresetSlugs: [
      "resize-image-to-20kb",
      "resize-image-to-50kb",
      "resize-image-to-100kb",
    ],
    image: "/og/how-to-resize-images-to-pixel-dimensions.webp",
    status: "published",
    publishedDate: "2026-12-16",
    modifiedDate: "2026-12-21",
    outline: [
      "Read the required dimensions",
      "Enter a dimension and lock the aspect ratio",
      "Verify both dimensions and file size",
    ],
    intro:
      "Use Resize Image to set pixel dimensions. If the requested width and height have a different shape from the source, crop to the correct ratio first.",
    sections: [
      {
        heading: "Photo and signature limits for Indian applications",
        paragraphs: [
          "Check the current form for format, pixel dimensions and file size separately. For example, the JEE Main 2026 written instructions specified JPG/JPEG, 10–200 KB for a photograph and 10–100 KB for a signature. A 125 KB JPEG met the photo size rule but exceeded the signature limit.",
          "Set any required crop and dimensions first. Then use KB / MB with dimension reduction disabled. Check the file properties before submitting, especially when a minimum size is listed.",
        ],
        source: {
          label:
            "JEE Main 2026 Information Bulletin, application instructions, Step 2 (PDF)",
          href: "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2025/10/202510311145384616.pdf",
        },
      },
      {
        heading: "Why a saved signature may need a different size",
        paragraphs: [
          "The September 2025 UPSC CSO/CSteno notice specified JPG files of 20–300 KB for the photograph and signature. A 15 KB signature would have been too small here. Keep a full-resolution original so you can export a fresh copy for each application.",
        ],
        source: {
          label: "UPSC CSO/CSteno notice, Appendix I (PDF)",
          href: "https://www.upsc.gov.in/uploads/2026/05/Notif-CSO-2025-CSteno-2019-2021-Engl.pdf#page=10",
        },
      },
      {
        heading: "Read the required dimensions",
        paragraphs: [
          "An 800 × 600 upload is a 4:3 rectangle. Resizing a square image to those dimensions without cropping will stretch it. Choose a crop that keeps key subjects in view.",
        ],
      },
      {
        heading: "Enter a dimension and lock the aspect ratio",
        paragraphs: [
          "Open Resize Image, choose pixels, keep the aspect ratio locked and enter the required width or height. From a 1600 × 1200 source, setting 800 pixels wide should yield 800 × 600.",
        ],
      },
      {
        heading: "Verify both dimensions and file size",
        paragraphs: [
          "Check the output dimensions before uploading. A form may also have a byte limit. If so, compress the resized copy and verify its dimensions again. Enlarging a small photo will not restore detail.",
        ],
      },
    ],
  },
  {
    slug: "how-to-convert-webp-to-jpg",
    title: "How to Convert WebP to JPG on Mobile and Desktop | PDFToolkit",
    h1: "How to Convert WebP to JPG on Mobile and Desktop",
    metaDescription:
      "Convert WebP photos to JPG for apps and forms that expect JPEG. Adjust quality and review the output before uploading.",
    primaryKeyword: "how to convert webp to jpg",
    targetToolIds: ["webp-to-jpg", "webp-to-png", "compress-image"],
    image: "/og/how-to-convert-webp-to-jpg.webp",
    status: "published",
    publishedDate: "2026-12-16",
    modifiedDate: "2026-12-16",
    outline: [
      "Select the WebP file",
      "Convert and review the image",
      "Check the destination requirements",
    ],
    intro:
      "Convert WebP to JPG when the destination requires JPEG. Keep a WebP or PNG copy if your image contains transparent areas.",
    sections: [
      {
        heading: "Select the WebP file",
        paragraphs: [
          "Open WebP to JPG and choose the file from your device. If it is in a browser tab, first save a copy you own or have permission to use.",
        ],
      },
      {
        heading: "Convert and review the image",
        paragraphs: [
          "Choose a quality setting, convert, and inspect the result around faces, text and fine detail. JPG is lossy and has no alpha channel, so use WebP to PNG if the destination needs transparent pixels.",
        ],
      },
      {
        heading: "Check the destination requirements",
        paragraphs: [
          "A form may accept JPG but enforce a separate file size or image dimension limit. Check the output requirements and use the image compressor or resizer if needed.",
        ],
      },
    ],
  },
  {
    slug: "why-is-my-pdf-file-so-large",
    title: "Why Is My PDF File So Large? | PDFToolkit",
    h1: "Why Is My PDF File So Large?",
    metaDescription:
      "Identify whether scans, photographs or unnecessary pages are driving PDF file size, then choose the right way to make it smaller.",
    primaryKeyword: "why is my pdf so large",
    targetToolIds: ["compress-pdf", "split-pdf", "remove-pdf-pages"],
    image: "/og/why-is-my-pdf-file-so-large.webp",
    status: "published",
    publishedDate: "2026-12-16",
    modifiedDate: "2026-12-16",
    outline: [
      "Distinguish image pages from text",
      "Compare a short range with the full file",
      "Choose the change that fits the recipient",
    ],
    intro:
      "Start by comparing the page count with the file size. A handful of high-resolution scans can outweigh a much longer text-only PDF.",
    sections: [
      {
        heading: "Distinguish image pages from text",
        paragraphs: [
          "Try selecting a line of text in a PDF viewer. A page you cannot select may be a scan. This is a useful clue, since some scans have an invisible OCR text layer and some PDFs restrict selection.",
        ],
      },
      {
        heading: "Compare a short range with the full file",
        paragraphs: [
          "When a PDF contains both text and photos, extract a representative photo page and a text page as separate copies. Their sizes can reveal which type contributes more, although shared fonts and resources can affect the comparison.",
        ],
      },
      {
        heading: "Choose the change that fits the recipient",
        paragraphs: [
          "Compress the file when every page is required. Remove duplicate pages only when allowed. If the recipient accepts multiple files, split an oversized document and name each part clearly. Open the results before sending.",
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
    (g) => g.slug === slug && g.status === "published",
  );
}
