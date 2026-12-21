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
  "compress-image": {
    heading: "Compress Image",
    description:
      "Reduce JPG, PNG, and WebP image file sizes online with quality controls or KB/MB targets.",
    configure: "Choose compression",
    instruction:
      "Pick Recommended, Custom Quality, or a Target File Size preset.",
    action: "Compress Image",
    related: "resize-image",
  },
  "resize-image": {
    heading: "Resize Image",
    description:
      "Resize by pixels or percentage, fit a frame, or aim for a file size in KB or MB.",
    configure: "Set image size",
    instruction:
      "Choose dimensions or select KB / MB to set a file size target.",
    action: "Resize Image",
    related: "compress-image",
  },
  "crop-image": {
    heading: "Crop Image",
    description:
      "Crop JPG, PNG, and WebP photos interactively with aspect ratio presets and pixel precision.",
    configure: "Adjust crop area",
    instruction:
      "Drag or resize the crop frame, or pick an aspect ratio preset.",
    action: "Crop Image",
    related: "resize-image",
  },
  "jpg-to-png": {
    heading: "JPG to PNG Converter",
    description:
      "Convert JPG and JPEG photos into lossless PNG files in your browser.",
    configure: "Configure PNG export",
    instruction:
      "Optionally adjust dimensions or strip metadata before converting.",
    action: "Convert to PNG",
    related: "png-to-jpg",
  },
  "png-to-jpg": {
    heading: "PNG to JPG Converter",
    description:
      "Convert PNG graphics into JPG files with configurable quality and background fill.",
    configure: "Set quality & background",
    instruction:
      "Choose JPG quality and a background color for transparent areas.",
    action: "Convert to JPG",
    related: "jpg-to-png",
  },
  "webp-to-jpg": {
    heading: "WebP to JPG Converter",
    description:
      "Convert WebP images into universally compatible JPG files online.",
    configure: "Set JPG quality",
    instruction:
      "Adjust output quality and background fill for transparent WebP pixels.",
    action: "Convert to JPG",
    related: "webp-to-png",
  },
  "webp-to-png": {
    heading: "WebP to PNG Converter",
    description:
      "Convert WebP images into lossless PNG files while preserving transparency.",
    configure: "Configure PNG output",
    instruction:
      "Optionally resize dimensions or strip metadata before exporting.",
    action: "Convert to PNG",
    related: "webp-to-jpg",
  },
  "jpg-to-webp": {
    heading: "JPG to WebP Converter",
    description: "Convert JPG photos into compact, web-optimized WebP images.",
    configure: "Set WebP quality",
    instruction:
      "Choose WebP quality and optional dimensions for smaller web assets.",
    action: "Convert to WebP",
    related: "compress-image",
  },
  "png-to-webp": {
    heading: "PNG to WebP Converter",
    description:
      "Convert PNG graphics into WebP format while preserving alpha transparency.",
    configure: "Set WebP quality",
    instruction:
      "Choose WebP quality while keeping transparent backgrounds intact.",
    action: "Convert to WebP",
    related: "webp-to-png",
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
