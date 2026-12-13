export interface PlannedPdfToolSeoSpec {
  readonly id: string;
  readonly name: string;
  readonly slug: string;
  readonly seoTitle: string;
  readonly metaDescription: string;
  readonly primaryKeyword: string;
  readonly secondaryKeywords: readonly string[];
  readonly category: "Convert to PDF" | "Convert from PDF" | "Edit PDF" | "PDF Security" | "Optimize PDF" | "Organize PDF" | "Advanced PDF";
  readonly status: "planned";
  readonly indexingEligibility: false;
  readonly priority: "P2" | "P3";
}

/**
 * Planned PDF tool SEO specifications from the 30-tool competitor roadmap.
 * Kept strictly unindexed (`indexingEligibility: false`) until processing engines
 * and verification tests are implemented.
 */
export const PLANNED_PDF_TOOL_ROADMAP: readonly PlannedPdfToolSeoSpec[] = [
  {
    id: "pdf-to-word",
    name: "PDF to Word",
    slug: "pdf-to-word",
    seoTitle: "PDF to Word Converter – Free Editable DOCX",
    metaDescription:
      "Convert PDF to an editable Word document online. Keep your text and layout, then download the DOCX.",
    primaryKeyword: "pdf to word",
    secondaryKeywords: ["pdf to word online", "pdf to word free", "convert pdf to docx", "pdf to editable word"],
    category: "Convert from PDF",
    status: "planned",
    indexingEligibility: false,
    priority: "P2",
  },
  {
    id: "word-to-pdf",
    name: "Word to PDF",
    slug: "word-to-pdf",
    seoTitle: "Word to PDF Converter – Convert DOCX to PDF Free",
    metaDescription:
      "Turn DOC and DOCX files into clean PDFs online. Fonts and layout stay ready to share or print.",
    primaryKeyword: "word to pdf",
    secondaryKeywords: ["word to pdf online", "word to pdf free", "docx to pdf converter", "doc to pdf"],
    category: "Convert to PDF",
    status: "planned",
    indexingEligibility: false,
    priority: "P2",
  },
  {
    id: "pdf-to-excel",
    name: "PDF to Excel",
    slug: "pdf-to-excel",
    seoTitle: "PDF to Excel Converter – Extract Tables Free",
    metaDescription:
      "Pull tables from your PDF into an editable Excel sheet. Save time on retyping data.",
    primaryKeyword: "pdf to excel",
    secondaryKeywords: ["pdf to excel online", "pdf to xlsx", "extract tables from pdf", "pdf spreadsheet converter"],
    category: "Convert from PDF",
    status: "planned",
    indexingEligibility: false,
    priority: "P2",
  },
  {
    id: "excel-to-pdf",
    name: "Excel to PDF",
    slug: "excel-to-pdf",
    seoTitle: "Excel to PDF Converter – XLSX to PDF Online",
    metaDescription:
      "Convert Excel spreadsheets to tidy PDF files that are easy to share and print.",
    primaryKeyword: "excel to pdf",
    secondaryKeywords: ["excel to pdf online", "xlsx to pdf", "xls to pdf", "spreadsheet to pdf"],
    category: "Convert to PDF",
    status: "planned",
    indexingEligibility: false,
    priority: "P2",
  },
  {
    id: "pdf-to-powerpoint",
    name: "PDF to PowerPoint",
    slug: "pdf-to-powerpoint",
    seoTitle: "PDF to PowerPoint Converter – PDF to PPT Free",
    metaDescription:
      "Turn PDF pages into editable PowerPoint slides you can update and present.",
    primaryKeyword: "pdf to ppt",
    secondaryKeywords: ["pdf to pptx", "pdf to powerpoint free", "convert pdf to presentation"],
    category: "Convert from PDF",
    status: "planned",
    indexingEligibility: false,
    priority: "P2",
  },
  {
    id: "ppt-to-pdf",
    name: "PowerPoint to PDF",
    slug: "ppt-to-pdf",
    seoTitle: "PPT to PDF Converter – Free Online",
    metaDescription:
      "Convert PPT and PPTX presentations to PDF while keeping each slide neat and shareable.",
    primaryKeyword: "ppt to pdf",
    secondaryKeywords: ["ppt to pdf online", "pptx to pdf", "powerpoint to pdf free", "convert slides to pdf"],
    category: "Convert to PDF",
    status: "planned",
    indexingEligibility: false,
    priority: "P2",
  },
  {
    id: "edit-pdf",
    name: "Edit PDF",
    slug: "edit-pdf",
    seoTitle: "Edit PDF Online Free – Add Text and Images",
    metaDescription:
      "Add text, images, shapes and highlights to your PDF right in the browser.",
    primaryKeyword: "edit pdf",
    secondaryKeywords: ["edit pdf online", "free pdf editor", "add text to pdf", "annotate pdf online"],
    category: "Edit PDF",
    status: "planned",
    indexingEligibility: false,
    priority: "P2",
  },
  {
    id: "sign-pdf",
    name: "Sign PDF",
    slug: "sign-pdf",
    seoTitle: "Sign PDF Online – Add Your E-Signature Free",
    metaDescription:
      "Draw, type or upload your signature and place it on any PDF page in a few clicks.",
    primaryKeyword: "sign pdf",
    secondaryKeywords: ["sign pdf online", "add signature to pdf", "electronic signature pdf", "e-sign pdf"],
    category: "Edit PDF",
    status: "planned",
    indexingEligibility: false,
    priority: "P2",
  },
  {
    id: "watermark-pdf",
    name: "Watermark PDF",
    slug: "watermark-pdf",
    seoTitle: "Add Watermark to PDF Online Free",
    metaDescription:
      "Stamp a text or image watermark on your PDF. Choose position, size and transparency.",
    primaryKeyword: "add watermark to pdf",
    secondaryKeywords: ["watermark pdf online", "pdf watermark free", "add text watermark to pdf"],
    category: "Edit PDF",
    status: "planned",
    indexingEligibility: false,
    priority: "P2",
  },
  {
    id: "ocr-pdf",
    name: "OCR PDF",
    slug: "ocr-pdf",
    seoTitle: "OCR PDF Online – Make Scanned PDF Searchable",
    metaDescription:
      "Turn scanned PDFs into searchable, selectable text with online OCR.",
    primaryKeyword: "ocr pdf",
    secondaryKeywords: ["ocr pdf online", "free pdf ocr", "scanned pdf to text", "searchable pdf converter"],
    category: "Edit PDF",
    status: "planned",
    indexingEligibility: false,
    priority: "P3",
  },
  {
    id: "html-to-pdf",
    name: "HTML to PDF",
    slug: "html-to-pdf",
    seoTitle: "HTML to PDF Converter – Save Web Pages as PDF",
    metaDescription:
      "Paste a page address and save the web page as a PDF for offline reading or records.",
    primaryKeyword: "html to pdf",
    secondaryKeywords: ["html to pdf online", "webpage to pdf", "url to pdf", "convert html file to pdf"],
    category: "Convert to PDF",
    status: "planned",
    indexingEligibility: false,
    priority: "P3",
  },
  {
    id: "crop-pdf",
    name: "Crop PDF",
    slug: "crop-pdf",
    seoTitle: "Crop PDF Online Free – Trim PDF Margins",
    metaDescription:
      "Cut extra margins or select the area to keep on one page or all pages.",
    primaryKeyword: "crop pdf",
    secondaryKeywords: ["crop pdf online", "trim pdf margins", "remove white margins from pdf", "crop pdf pages"],
    category: "Organize PDF",
    status: "planned",
    indexingEligibility: false,
    priority: "P2",
  },
  {
    id: "repair-pdf",
    name: "Repair PDF",
    slug: "repair-pdf",
    seoTitle: "Repair PDF Online – Fix a Damaged PDF File",
    metaDescription:
      "Try to recover pages and content from a PDF that will not open correctly.",
    primaryKeyword: "repair pdf",
    secondaryKeywords: ["repair pdf online", "repair damaged pdf", "fix corrupted pdf", "recover pdf file"],
    category: "Optimize PDF",
    status: "planned",
    indexingEligibility: false,
    priority: "P3",
  },
  {
    id: "pdf-to-pdfa",
    name: "PDF to PDF/A",
    slug: "pdf-to-pdfa",
    seoTitle: "PDF to PDF/A Converter for Archiving",
    metaDescription:
      "Convert your PDF to the PDF/A format used for long-term document storage.",
    primaryKeyword: "pdf to pdfa",
    secondaryKeywords: ["convert pdf to pdf/a", "pdf archive converter", "pdf/a converter online"],
    category: "Convert from PDF",
    status: "planned",
    indexingEligibility: false,
    priority: "P3",
  },
  {
    id: "redact-pdf",
    name: "Redact PDF",
    slug: "redact-pdf",
    seoTitle: "Redact PDF Online – Black Out Sensitive Text",
    metaDescription:
      "Permanently remove private text and images from your PDF before you share it.",
    primaryKeyword: "redact pdf",
    secondaryKeywords: ["redact pdf online", "black out text in pdf", "permanent pdf redaction"],
    category: "PDF Security",
    status: "planned",
    indexingEligibility: false,
    priority: "P3",
  },
  {
    id: "compare-pdf",
    name: "Compare PDF",
    slug: "compare-pdf",
    seoTitle: "Compare PDF Files Online – Find Differences",
    metaDescription:
      "Check two PDF versions side by side and spot what changed.",
    primaryKeyword: "compare pdf",
    secondaryKeywords: ["compare pdf online", "compare two pdf files", "find differences between pdf files"],
    category: "Advanced PDF",
    status: "planned",
    indexingEligibility: false,
    priority: "P3",
  },
];
