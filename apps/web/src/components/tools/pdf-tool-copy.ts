interface PdfToolCopy {
  heading: string;
  description: string;
  configure: string;
  instruction: string;
  action: string;
  related?: string;
}

export const PDF_TOOL_COPY: Partial<Record<string, PdfToolCopy>> = {
  "merge-pdf": {
    heading: "Merge PDF files",
    description:
      "Combine multiple PDFs into one document. Free, fast and easy.",
    configure: "Arrange files",
    instruction: "Put the PDFs in the order you want.",
    action: "Merge PDF",
  },
  "split-pdf": {
    heading: "Split a PDF",
    description: "Save individual pages or divide a PDF into smaller files.",
    configure: "Choose pages",
    instruction:
      "Enter page ranges, split every few pages, or save each page separately.",
    action: "Split PDF",
  },
  "compress-pdf": {
    heading: "Compress PDF files",
    description: "Make PDFs smaller for email, uploads, and sharing.",
    configure: "Choose compression",
    instruction: "Pick a preset or enter a target size.",
    action: "Compress PDF",
    related: "split-pdf",
  },
  "pdf-to-jpg": {
    heading: "Convert PDF to JPG",
    description: "Save selected PDF pages as JPG images.",
    configure: "Choose image quality",
    instruction:
      "Set the quality and resolution, and choose the pages to export.",
    action: "Convert to JPG",
    related: "extract-pdf-pages",
  },
  "jpg-to-pdf": {
    heading: "Convert JPG to PDF",
    description: "Combine JPG photos or scans into one PDF.",
    configure: "Arrange images",
    instruction: "Put the images in order and choose a page layout.",
    action: "Convert to PDF",
    related: "pdf-to-jpg",
  },
  "png-to-pdf": {
    heading: "Convert PNG to PDF",
    description: "Turn PNG screenshots and graphics into one PDF.",
    configure: "Arrange images",
    instruction: "Put the images in order and choose a page layout.",
    action: "Convert to PDF",
    related: "pdf-to-png",
  },
  "pdf-to-png": {
    heading: "Convert PDF to PNG",
    description: "Save selected PDF pages as PNG images.",
    configure: "Choose pages and resolution",
    instruction: "Select the pages to export and set the image resolution.",
    action: "Convert to PNG",
    related: "compress-pdf",
  },
  "rotate-pdf": {
    heading: "Rotate PDF pages",
    description: "Turn sideways or upside-down pages the right way up.",
    configure: "Rotate pages",
    instruction: "Choose the angle and the pages you want to turn.",
    action: "Rotate PDF",
    related: "extract-pdf-pages",
  },
  "remove-pdf-pages": {
    heading: "Remove pages from a PDF",
    description: "Delete unwanted pages and save a new copy.",
    configure: "Select pages to remove",
    instruction: "Pick the pages you want to leave out.",
    action: "Remove pages",
    related: "rotate-pdf",
  },
  "extract-pdf-pages": {
    heading: "Extract pages from a PDF",
    description: "Save the pages you need in a new PDF or separate files.",
    configure: "Select pages to keep",
    instruction: "Pick the pages you want to save.",
    action: "Extract pages",
    related: "organize-pdf",
  },
  "organize-pdf": {
    heading: "Organize PDF pages",
    description: "Reorder, rotate, duplicate, or delete pages in a PDF.",
    configure: "Arrange pages",
    instruction: "Move the pages into order or use the controls on each page.",
    action: "Save PDF",
  },
  "add-page-numbers": {
    heading: "Add page numbers to a PDF",
    description: "Number your PDF pages and choose where the numbers appear.",
    configure: "Set page numbering",
    instruction: "Choose the position, format, and starting number.",
    action: "Add page numbers",
    related: "rotate-pdf",
  },
  "protect-pdf": {
    heading: "Password-protect a PDF",
    description: "Set a password that readers must enter to open your PDF.",
    configure: "Set a password",
    instruction: "Enter and confirm a password. Keep a copy somewhere safe.",
    action: "Protect PDF",
    related: "split-pdf",
  },
  "unlock-pdf": {
    heading: "Unlock a PDF",
    description:
      "Remove password protection from a PDF you have permission to unlock.",
    configure: "Enter the password",
    instruction:
      "Enter the current password and confirm that you have permission.",
    action: "Unlock PDF",
    related: "merge-pdf",
  },
};

export function getFileSelectionLabel(
  formats: readonly string[],
  multiple: boolean,
) {
  const format = formats.length === 1 ? formats[0]!.toUpperCase() : "image";
  const noun = format === "PDF" ? "file" : "image";
  return `Select ${format === "image" ? "" : `${format} `}${noun}${multiple ? "s" : ""}`;
}
