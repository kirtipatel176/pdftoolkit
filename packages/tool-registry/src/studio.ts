export const STUDIO_TOOLS = [
  {
    id: "passport-size-photo-maker",
    name: "Passport Size Photo Maker",
    icon: "IdCard",
    title: "Passport Size Photo Maker Online Free – Create & Print",
    description:
      "Make a passport size photo from a portrait. Crop to 35 × 45 mm or 2 × 2 inches, check print resolution and arrange multiple copies on an A4 sheet.",
    step: "Set the print size and resolution, then move the portrait in the frame.",
    question: "How should I print my photos?",
    answer:
      "Use actual size or 100% scaling. Measure one copy before printing a full set.",
    related: [
      "signature-resizer",
      "exam-photo-signature-resizer",
      "image-dimension-checker",
      "resize-image",
    ],
    keyword: "passport size photo maker",
  },
  {
    id: "signature-resizer",
    name: "Signature Resizer",
    icon: "PenTool",
    title: "Signature Resizer Online – Change Pixels and KB for Free",
    description:
      "Resize a scanned signature in pixels or millimetres. Set a 10 KB, 20 KB or 50 KB limit, adjust contrast and check the ink before downloading a copy.",
    step: "Choose the signature box and add a little padding around the ink.",
    question: "Why is there space around my writing?",
    answer:
      "Padding keeps your handwriting in proportion. Check that fine lines remain visible at the final size.",
    related: [
      "passport-size-photo-maker",
      "exam-photo-signature-resizer",
      "image-dimension-checker",
      "crop-image",
    ],
    keyword: "signature resizer",
  },
  {
    id: "exam-photo-signature-resizer",
    name: "Exam Photo and Signature Resizer",
    icon: "UserCheck",
    title: "Exam Photo & Signature Resizer – SSC, IBPS, UPSC and More",
    description:
      "Find SSC, IBPS, UPSC, RRB, SBI, GATE, NEET, JEE Main, CUET, OJAS and PAN photo or signature settings. Check official notices or enter GPSC limits manually.",
    step: "Select the exact notification and check whether the portal also requires live capture.",
    question: "Can I upload a saved SSC CGL photograph?",
    answer:
      "The 2026 notice requires live capture on the official portal. Use the signature option for a scanned signature.",
    related: [
      "passport-size-photo-maker",
      "signature-resizer",
      "compress-image",
      "image-dimension-checker",
    ],
    keyword: "exam photo resizer",
  },
  {
    id: "merge-images",
    name: "Merge Images",
    icon: "ImagePlus",
    title: "Merge Images Online Free – Combine Photos into One File",
    description:
      "Merge images online into one JPG or PNG. Place photos side by side, stack them vertically or build a grid with custom gaps and a background colour.",
    step: "Select a layout, move the files into order and check the spaces between pictures.",
    question: "Will my images be cropped?",
    answer:
      "Merge fits the whole picture in its cell. Use Photo Collage for tighter framing.",
    related: [
      "photo-collage-maker",
      "image-to-pdf",
      "resize-image",
      "watermark-image",
    ],
    keyword: "merge images online",
  },
  {
    id: "watermark-pdf",
    name: "Add Watermark to PDF",
    icon: "Stamp",
    title: "Add Watermark to PDF Online Free – Text or Image Logo",
    description:
      "Watermark PDF pages with a logo or text. Choose a page range, position, rotation and opacity, then review placement and save a new PDF on your device.",
    step: "Choose pages and move the watermark clear of important text.",
    question: "Does a watermark prevent editing?",
    answer:
      "A watermark adds a visible mark. It provides no access control or guarantee against removal.",
    related: ["sign-pdf", "protect-pdf", "pdf-page-counter", "organize-pdf"],
    keyword: "watermark PDF",
  },
  {
    id: "watermark-image",
    name: "Add Watermark to Image",
    icon: "Stamp",
    title: "Watermark Image Online Free – Add a Logo or Text to Photos",
    description:
      "Watermark an image with a transparent logo or text credit. Adjust position, angle and opacity on the photo and save a marked JPG or PNG in your browser.",
    step: "Choose a logo or type a credit, then drag it into position.",
    question: "What logo file works best?",
    answer: "Use a transparent PNG to keep the photo visible around the logo.",
    related: [
      "add-text-to-image",
      "watermark-pdf",
      "image-background-color",
      "resize-image",
    ],
    keyword: "watermark image",
  },
  {
    id: "sign-pdf",
    name: "Sign PDF",
    icon: "PenTool",
    title: "Sign PDF Online Free – Draw, Type or Upload a Signature",
    description:
      "Sign a PDF online by drawing, typing or uploading a visual signature. Choose the page and position, inspect the preview and download the signed copy.",
    step: "Choose a page and drag your own signature to the signing line.",
    question: "Is this a certificate-based digital signature?",
    answer:
      "No. This adds a visible electronic signature only. It does not verify identity or apply a digital certificate.",
    related: [
      "watermark-pdf",
      "add-blank-pages-to-pdf",
      "signature-resizer",
      "pdf-page-counter",
    ],
    keyword: "sign PDF online",
  },
  {
    id: "add-blank-pages-to-pdf",
    name: "Add Blank Pages to PDF",
    icon: "FilePlus2",
    title: "Add Blank Pages to PDF Online – Insert Before or After",
    description:
      "Insert blank pages into a PDF before or after a selected page. Match the neighbouring sheet or choose A4 or Letter, then check the new page count.",
    step: "Choose an insertion point and check the paper size for duplex printing.",
    question: "Where can I add pages?",
    answer:
      "Choose before page one for a cover sheet or after any page for extra writing space.",
    related: [
      "pdf-page-counter",
      "organize-pdf",
      "merge-pdf",
      "add-page-numbers",
    ],
    keyword: "add blank page to PDF",
  },
  {
    id: "add-text-to-image",
    name: "Add Text to Image",
    icon: "FileImage",
    title: "Add Text to an Image Online Free – Caption Your Photo",
    description:
      "Add text to a photo online. Choose a font, size, colour and alignment, place the caption over the image and save the result as a JPG or PNG file.",
    step: "Enter your caption and drag its anchor away from the edge.",
    question: "Can I edit the text after downloading?",
    answer:
      "Export flattens the caption into pixels. Keep your original for future edits.",
    related: [
      "watermark-image",
      "photo-collage-maker",
      "image-background-color",
      "resize-image",
    ],
    keyword: "add text to image",
  },
  {
    id: "photo-collage-maker",
    name: "Photo Collage Maker",
    icon: "LayoutGrid",
    title: "Free Photo Collage Maker – Combine Pictures in a Grid",
    description:
      "Create a photo collage online using a row, column or grid. Adjust framing for individual pictures, choose spacing and save the layout as one image.",
    step: "Select a picture and adjust its framing independently of the other cells.",
    question: "How can I keep every edge visible?",
    answer: "Switch to Merge Images for a full-frame layout with padding.",
    related: [
      "merge-images",
      "crop-image",
      "add-text-to-image",
      "watermark-image",
    ],
    keyword: "photo collage maker",
  },
  {
    id: "rotate-image",
    name: "Rotate Image",
    icon: "RotateCw",
    title: "Rotate Image Online Free – Turn Photos 90°, 180° or 270°",
    description:
      "Rotate an image online by 90°, 180° or 270°. Preview the orientation, check the corrected dimensions and download a new JPG or PNG without editing the original.",
    step: "Pick the clockwise angle that puts the top of the image upright.",
    question: "Does rotation swap dimensions?",
    answer:
      "A quarter turn exchanges width and height. A half turn keeps the original dimensions.",
    related: [
      "flip-image",
      "image-dimension-checker",
      "crop-image",
      "resize-image",
    ],
    keyword: "rotate image",
  },
  {
    id: "flip-image",
    name: "Flip Image",
    icon: "FlipHorizontal",
    title: "Flip Image Online Free – Mirror Horizontally or Vertically",
    description:
      "Flip an image horizontally or vertically to correct a mirrored selfie or create a reflection. Compare both views and export a new JPG or PNG file.",
    step: "Select a horizontal or vertical reflection and check any lettering.",
    question: "How do I correct mirrored writing?",
    answer:
      "Flip horizontally to exchange the left and right sides of a selfie.",
    related: [
      "rotate-image",
      "add-text-to-image",
      "crop-image",
      "image-dimension-checker",
    ],
    keyword: "flip image online",
  },
  {
    id: "image-dimension-checker",
    name: "Image Dimension Checker",
    icon: "ScanLine",
    title: "Image Size Checker – Check Width, Height and File Size",
    description:
      "Check image size in pixels and bytes, identify the format and read the aspect ratio. Inspect a JPG, PNG or WebP locally before resizing it for a form.",
    step: "Review the decoded dimensions after camera orientation is applied.",
    question: "Do equal pixel sizes mean equal file sizes?",
    answer:
      "No. Format, compression and image detail affect how many bytes a file needs.",
    related: [
      "resize-image",
      "compress-image",
      "signature-resizer",
      "passport-size-photo-maker",
    ],
    keyword: "image size checker",
  },
  {
    id: "pdf-page-counter",
    name: "PDF Page Counter",
    icon: "Hash",
    title: "PDF Page Counter Online Free – Check Pages and Paper Size",
    description:
      "Count PDF pages online and check each page’s dimensions and the total file size. Find mixed paper sizes before printing or submitting a document.",
    step: "Read the total and compare the page dimensions in the report.",
    question: "Are blank pages counted?",
    answer:
      "Yes. The count includes every physical page in the PDF page tree, including blank pages.",
    related: [
      "add-blank-pages-to-pdf",
      "split-pdf",
      "organize-pdf",
      "merge-pdf",
    ],
    keyword: "PDF page counter",
  },
  {
    id: "grayscale-image",
    name: "Image to Grayscale",
    icon: "SlidersHorizontal",
    title: "Convert Image to Grayscale Online Free – Black and White",
    description:
      "Convert a colour image to grayscale online. Adjust the strength, compare the original with the preview and download a monochrome or partly desaturated copy.",
    step: "Set intensity to 100% for full grayscale or reduce it to retain some colour.",
    question: "Does this turn a scan into pure black ink?",
    answer:
      "Grayscale keeps shades of grey, which helps preserve fine detail and shadows.",
    related: [
      "image-background-color",
      "rotate-image",
      "compress-image",
      "add-text-to-image",
    ],
    keyword: "grayscale image",
  },
  {
    id: "image-background-color",
    name: "Image Background Colour",
    icon: "ImagePlus",
    title: "Add Background Colour to Transparent PNG and WebP Images",
    description:
      "Fill the transparent areas of an image with a solid background colour. Check the edges of a PNG or WebP logo and save a flattened copy as JPG or PNG.",
    step: "Choose a colour and check the edges of transparent objects.",
    question: "Will it replace an opaque background?",
    answer:
      "Only transparent or partially transparent pixels reveal the new colour. This tool does not remove a background.",
    related: [
      "watermark-image",
      "grayscale-image",
      "add-text-to-image",
      "image-dimension-checker",
    ],
    keyword: "transparent image background",
  },
  {
    id: "image-to-pdf",
    name: "Image to PDF",
    icon: "Files",
    title: "Image to PDF Converter – Combine JPG, PNG and WebP Files",
    description:
      "Convert JPG, PNG and WebP images into one PDF online. Reorder photos, choose margins and paper size, then save a multi-page document in your browser.",
    step: "Move the images into reading order and choose the printable area.",
    question: "Are wide photos stretched?",
    answer:
      "Each photo fits inside the margins with its original proportions. One image becomes one page.",
    related: [
      "merge-images",
      "compress-pdf",
      "organize-pdf",
      "pdf-page-counter",
    ],
    keyword: "image to PDF",
  },
];
