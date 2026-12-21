interface ImageTargetPage {
  slug: string;
  toolId: "resize-image" | "compress-image";
  targetKB?: number;
  h1: string;
  title: string;
  description: string;
  example: string;
  steps: readonly string[];
  check: string;
}

export const IMAGE_TARGET_PAGES: readonly ImageTargetPage[] = [
  {
    slug: "resize-image-by-kb",
    toolId: "resize-image",
    h1: "Resize image by KB",
    title: "Resize Image by KB – Set a Custom File Size",
    description:
      "Enter a size in KB for a JPG, PNG or WebP file. Adjust compression in your browser and choose whether to reduce pixel dimensions.",
    example:
      "For a form that accepts 40–150 KB, try 145 KB to leave room below the maximum. Check both ends of the range after resizing.",
    steps: [
      "Enter the upper limit in KB. One KB here is 1,000 bytes.",
      "Open Resize Image and select your file. Keep the original format unless the form requests another one.",
      "Turn off dimension reduction if the form also checks width and height. Select Resize Image and review the result.",
    ],
    check:
      "A size target sets a ceiling. It does not pad a file to meet a minimum. If the output is too small, start from a more detailed original.",
  },
  {
    slug: "resize-image-to-20kb",
    toolId: "resize-image",
    targetKB: 20,
    h1: "Resize image to 20 KB",
    title: "Resize Image to 20KB – Signatures and Small Scans",
    description:
      "Prepare a small signature image for a 20 KB limit. Trim blank margins, choose the requested format and check fine strokes before submitting.",
    example:
      "For a scanned signature with a 20 KB cap, a full sheet of paper wastes most of the available space. Crop to the signed area first.",
    steps: [
      "Leave a small margin around the ink so no letter is clipped.",
      "Select the cropped file in Resize Image. Choose JPG if the upload field requires JPEG.",
      "Confirm the 20 KB target and select Resize Image. Zoom in on the thinnest strokes in the download.",
    ],
    check:
      "If ink breaks up, rescan in even light on plain paper. Check whether 20 KB is the minimum or the maximum before reducing it further.",
  },
  {
    slug: "resize-image-to-50kb",
    toolId: "resize-image",
    targetKB: 50,
    h1: "Resize image to 50 KB",
    title: "Resize Image to 50KB – Application Photos",
    description:
      "Prepare a portrait for a 50 KB file limit in your browser. Check the required crop, output format and pixel dimensions before you upload.",
    example:
      "For a portrait field that asks for 300 × 400 pixels and up to 50 KB, prepare the 3:4 crop before adjusting the file size.",
    steps: [
      "Use Crop Image to match the aspect ratio, then set the required dimensions in Pixels mode and save that copy.",
      "Open the copy with the 50 KB target. Disable dimension reduction to keep the required width and height.",
      "Select Resize Image. Check the face at full size and verify the downloaded dimensions.",
    ],
    check:
      "If you still exceed 50 KB, try a cleaner background or use JPG if permitted. A smaller pixel count can cause a separate form error.",
  },
  {
    slug: "resize-image-to-100kb",
    toolId: "resize-image",
    targetKB: 100,
    h1: "Resize image to 100 KB",
    title: "Resize Image to 100KB – Photos for Online Forms",
    description:
      "Reduce a large photo toward 100 KB in your browser. Choose a compatible format and check the result against your form’s file size range.",
    example:
      "A phone photo of a certificate can contain more detail in the desk around it than in the printed text. Keep all four corners and crop away the desk.",
    steps: [
      "Check that the field accepts an image. A PDF-only field needs a PDF file.",
      "Select your photo and confirm 100 KB. Allow smaller dimensions only if there is no fixed pixel requirement.",
      "Run Resize Image and compare the smallest print with the original before downloading.",
    ],
    check:
      "If numbers are hard to read, retake the photo in focus and avoid glare. If the form allows a higher limit, enter that target instead.",
  },
  {
    slug: "compress-image-to-50kb",
    toolId: "compress-image",
    targetKB: 50,
    h1: "Compress image to 50 KB",
    title: "Compress Image to 50KB – JPG, PNG and WebP",
    description:
      "Try a 50 KB compression target without changing width or height. Compare output formats for a transparent graphic or a small website image.",
    example:
      "A 600 × 200 logo may need to stay the same width on a website. Try reducing its file size first and check the edges on a dark background.",
    steps: [
      "Select your graphic in Compress Image. Keep PNG or choose WebP if you need transparency.",
      "Leave the target at 50 KB and turn off dimension reduction. Select Compress Image.",
      "Compare edges, colours and bytes. If needed, test a second format from the original file.",
    ],
    check:
      "Detailed PNGs can exceed 50 KB even after colour reduction. If your layout allows a smaller image, enable dimension reduction and compare again.",
  },
];
