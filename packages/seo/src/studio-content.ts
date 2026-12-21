import type { ToolFaqItem } from "@pdftoolkit/types";
export const STUDIO_GUIDANCE: Record<
  string,
  { example: string; problem: string; faqs: ToolFaqItem[] }
> = {
  "passport-size-photo-maker": {
    example:
      "At 300 DPI a 35 × 45 mm portrait rounds to 413 × 531 pixels. A 2 × 2 inch print uses 600 × 600 pixels.",
    problem:
      "If the printed photo is too small, disable fit-to-page and measure a test print before cutting the full sheet.",
    faqs: [
      {
        question: "Can I use a phone photo?",
        answer:
          "Yes. Start with a sharp, evenly lit portrait and check that the face remains inside the crop.",
      },
      {
        question: "Does changing DPI restore detail?",
        answer:
          "Increasing the pixel count cannot recover detail lost in a blurry photo.",
      },
      {
        question: "Which size should I select?",
        answer:
          "Read the issuing authority’s instructions. The same crop is not accepted everywhere.",
      },
    ],
  },
  "signature-resizer": {
    example:
      "For a 140 × 60 pixel box, select pixels and enter 140 and 60. If the form specifies 10–20 KB, enter both boundaries, then check the saved size.",
    problem:
      "Faint strokes may disappear at low JPEG quality. Start with a closer scan and trim extra white space before reducing quality.",
    faqs: [
      {
        question: "Can I resize without stretching the letters?",
        answer:
          "Yes. Use padding to fit the signature inside the box and check the ends of each stroke.",
      },
      {
        question: "Why is the image below the minimum?",
        answer:
          "A simple signature may encode in very few bytes. Try a sharper source or higher quality within the permitted dimensions.",
      },
      {
        question: "Should I use PNG or JPG?",
        answer:
          "Use the format listed on the form. PNG can preserve transparency, while JPG uses a solid background.",
      },
    ],
  },
  "exam-photo-signature-resizer": {
    example:
      "Check the notice year before you choose Photograph or Signature. A photo size in millimetres requires a DPI value to calculate the pixel dimensions.",
    problem:
      "If your exam is missing, enter the values from the current notification. An older recruitment cycle may have different limits.",
    faqs: [
      {
        question: "Why are some fields empty?",
        answer:
          "An application name alone does not establish a size. Only documented settings are applied automatically.",
      },
      {
        question: "Does this submit my file?",
        answer:
          "No. Check the saved copy and complete the upload on the official portal.",
      },
      {
        question: "Is a file inside the KB range enough?",
        answer:
          "The portal may also check format, proportions, lighting, ink colour and live capture.",
      },
    ],
  },
  "merge-images": {
    example:
      "For a before-and-after comparison, place two pictures in a row. Use a vertical stack for screenshots intended for reading on a phone.",
    problem:
      "If the result is too large to export, reduce the cell size or combine fewer photos at a time.",
    faqs: [
      {
        question: "How do I change which image comes first?",
        answer:
          "Use the order controls beside the file names. Check the new layout in the preview.",
      },
      {
        question: "Can I mix image types?",
        answer:
          "Yes. You can combine JPG, PNG and WebP files and select one output format.",
      },
      {
        question: "Can each photo have its own page?",
        answer:
          "Use Image to PDF for individual pages. A merged image is a single canvas.",
      },
    ],
  },
  "watermark-pdf": {
    example:
      "To label the first three pages of a draft, preview page 1 and enter 1-3 for the page range. Check the widest and narrowest pages in the saved copy.",
    problem:
      "If the mark obscures small print, reduce opacity or move it into a clear margin before saving.",
    faqs: [
      {
        question: "Can I mark only selected pages?",
        answer:
          "Yes. Enter individual page numbers or a range within the document.",
      },
      {
        question: "Will a logo have a white box?",
        answer:
          "Use a PNG with transparent edges if the page should show through around the logo.",
      },
      {
        question: "Can I remove the mark later?",
        answer:
          "Keep the original. The exported mark is drawn into the page and has no separate editing controls.",
      },
    ],
  },
  "watermark-image": {
    example:
      "For a photo credit, place the name near a corner and leave a small gap on both sides so the text survives a slight crop.",
    problem:
      "If a light logo disappears into the image, move it over a darker area or increase its opacity.",
    faqs: [
      {
        question: "Can I use a diagonal watermark?",
        answer:
          "Yes. Rotate the mark and check that its corners stay inside the photo.",
      },
      {
        question: "Does a watermark block copying?",
        answer:
          "It makes authorship visible. Someone can still copy or crop the picture.",
      },
      {
        question: "Can I change the logo after export?",
        answer:
          "Use the original photo again to avoid layering two marks on top of each other.",
      },
    ],
  },
  "sign-pdf": {
    example:
      "For a signature line on the last page, check the page number first, place the mark above the line and compare its width to the printed name.",
    problem:
      "If the mark covers the date field, reduce its size and adjust the horizontal position before creating the PDF.",
    faqs: [
      {
        question: "Can I sign with a finger?",
        answer:
          "Choose Draw on a touch screen. Check the full stroke before placing it.",
      },
      {
        question: "Which file should I upload as a signature?",
        answer:
          "A tightly cropped PNG with a transparent background usually works well over a printed line.",
      },
      {
        question: "Will a recipient accept this signature?",
        answer:
          "Ask the recipient what they require. Some workflows need a digital certificate or an identity check.",
      },
    ],
  },
  "add-blank-pages-to-pdf": {
    example:
      "To make a chapter on page 6 start on the right in a duplex print, insert one page before it. The chapter now starts on page 7.",
    problem:
      "If the new sheet looks smaller than the surrounding pages, match the selected page size instead of choosing a fixed paper format.",
    faqs: [
      {
        question: "Does this change printed page numbers?",
        answer:
          "No. Existing numbers printed in the page content stay the same.",
      },
      {
        question: "Can I add space at the end?",
        answer: "Select the final page and choose After.",
      },
      {
        question: "How many pages should I see?",
        answer:
          "A 12-page file with two inserted sheets should contain 14 pages. Check the new positions in a PDF reader.",
      },
    ],
  },
  "add-text-to-image": {
    example:
      "For a short product caption, use a contrasting colour and place the text over a clear part of the background.",
    problem:
      "If a long line is clipped, shorten the caption or reduce the font size. Check both edges before exporting.",
    faqs: [
      {
        question: "How can I line up the caption?",
        answer: "Choose an alignment and move the text anchor in the preview.",
      },
      {
        question: "Why does the type look different on my phone?",
        answer:
          "Available fonts vary by device. The exported image keeps the appearance shown during creation.",
      },
      {
        question: "Can I caption a transparent image?",
        answer:
          "Use PNG output and keep transparency enabled to preserve clear areas.",
      },
    ],
  },
  "photo-collage-maker": {
    example:
      "For four portraits, use a grid and check each face separately. Leave a narrow gap so adjacent pictures do not run together.",
    problem:
      "If a face is cut off, select that picture and adjust its zoom and position. Recheck after changing the layout.",
    faqs: [
      {
        question: "Can I combine portrait and landscape shots?",
        answer:
          "Yes. Preview each cell because different proportions change how much of each photo is visible.",
      },
      {
        question: "Can I change the order?",
        answer:
          "Move the pictures in the file list to change their places in the collage.",
      },
      {
        question: "Can I save the grid as separate photos?",
        answer:
          "The exported collage is one image. Keep the source files for individual edits.",
      },
    ],
  },
  "rotate-image": {
    example:
      "A 1200 × 800 photo becomes 800 × 1200 after a quarter turn. Turning it 180° keeps the original dimensions.",
    problem:
      "If the photo already looks upright in the preview, its camera orientation has been applied. Do not turn it a second time.",
    faqs: [
      {
        question: "How do I fix an upside-down scan?",
        answer: "Choose 180° and check the direction of any printed text.",
      },
      {
        question: "Can I straighten a slightly tilted horizon?",
        answer:
          "This tool uses quarter turns. A small tilt needs a free-angle editor.",
      },
      {
        question: "Can I keep clear corners?",
        answer:
          "Use PNG and preserve transparency for an image with transparent areas.",
      },
    ],
  },
  "flip-image": {
    example:
      "Use horizontal flip to exchange left and right. Choose vertical flip to exchange the top and bottom of the picture.",
    problem:
      "If the words become harder to read, undo the flip and check whether the photo needs rotation instead.",
    faqs: [
      {
        question: "Does flipping change the image dimensions?",
        answer: "No. Reflection keeps the width and height unchanged.",
      },
      {
        question: "What happens with both axes selected?",
        answer: "Flipping both axes has the same visual effect as a 180° turn.",
      },
      {
        question: "Can I reverse a selfie without a new photo?",
        answer:
          "Yes. Flip horizontally and check a familiar detail such as a printed logo.",
      },
    ],
  },
  "image-dimension-checker": {
    example:
      "A 1200 × 800 image has a 3:2 aspect ratio. A form asking for 600 × 400 uses the same shape at half the width and height.",
    problem:
      "If the dimensions look reversed, compare the displayed orientation with your camera preview. Portrait photos can store rotation separately.",
    faqs: [
      {
        question: "Does checking a file change it?",
        answer:
          "No. The report reads the photo and produces no replacement file.",
      },
      {
        question: "What is the difference between KB and pixels?",
        answer:
          "KB describes stored data. Pixels describe the number of points across and down the image.",
      },
      {
        question: "How do I meet an upload limit?",
        answer:
          "Resize for a pixel limit or compress for a byte limit. Some forms specify both.",
      },
    ],
  },
  "pdf-page-counter": {
    example:
      "A cover, ten numbered pages and a blank back sheet count as twelve pages, even if the last printed number is 10.",
    problem:
      "If the total differs from the table of contents, check covers, inserts and unnumbered pages before removing anything.",
    faqs: [
      {
        question: "Can a scan be counted without reading the text?",
        answer:
          "Yes. The count comes from the PDF page structure, independent of text recognition.",
      },
      {
        question: "Can the pages have different sizes?",
        answer:
          "Yes. Inspect the individual measurements before choosing a printer setting.",
      },
      {
        question: "Does this produce a new PDF?",
        answer:
          "No. It shows a report and leaves the source document unchanged.",
      },
    ],
  },
  "grayscale-image": {
    example:
      "Use full intensity for neutral greys. Reduce the intensity if you want to keep a hint of colour in a portrait.",
    problem:
      "If two coloured lines look identical in grey, lower the intensity so the difference remains visible.",
    faqs: [
      {
        question: "Will grayscale make a smaller file?",
        answer:
          "File size depends on the output format and the detail in the image. Check the saved bytes.",
      },
      {
        question: "Can I keep a transparent background?",
        answer: "Export as PNG with transparency enabled.",
      },
      {
        question: "Can I restore colour from the final image?",
        answer:
          "Keep the original. Full grayscale loses the information needed to recover the original colours.",
      },
    ],
  },
  "image-background-color": {
    example:
      "Place a transparent logo on the same background colour as your presentation slide. Inspect the lighter edges before exporting.",
    problem:
      "If nothing changes, the white area may be part of the picture. Choose a source that contains transparent pixels.",
    faqs: [
      {
        question: "Can I remove a background with this tool?",
        answer: "No. It fills existing transparency only.",
      },
      {
        question: "Why do some edges look pale?",
        answer:
          "Semi-transparent edge pixels blend with the selected colour. Check them against the intended background.",
      },
      {
        question: "Will the exported JPG still be transparent?",
        answer: "No. JPEG stores a solid colour behind the visible picture.",
      },
    ],
  },
  "image-to-pdf": {
    example:
      "For a three-page application, put the front scan first, the reverse second and the receipt last. Open the exported PDF to check that order.",
    problem:
      "If a landscape photo leaves large margins, use a wider page orientation or choose a smaller margin.",
    faqs: [
      {
        question: "Can I mix phone photos and screenshots?",
        answer:
          "Yes. Combine supported image formats in one list and check the order before saving.",
      },
      {
        question: "Can I place several pictures on one page?",
        answer:
          "Merge the pictures into one image first and then convert that image.",
      },
      {
        question: "Can I search the text in a scan?",
        answer:
          "This conversion places images on pages. Searchable text requires separate optical character recognition.",
      },
    ],
  },
};
