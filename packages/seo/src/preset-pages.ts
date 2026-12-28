import { DOMAIN_CONFIG } from "@pdftoolkit/config";
import { targets, type Target } from "@pdftoolkit/tool-registry";
import { COMPRESSION_TARGET_PAGES } from "./compression-pages";
import { IMAGE_TARGET_PAGES } from "./image-target-pages";
import { getIndexableToolSeoEntries } from "./registry";

type Copy = [
  heading: string,
  title: string,
  description: string,
  question: string,
  answer: string,
];
const approved: Record<string, Copy> = {
  "compress-image-to-10kb": [
    "Compress Image to 10KB",
    "Compress Image to 10KB – Small JPGs and Icons",
    "Shrink a thumbnail or a tiny JPG toward 10 KB. Compare the edges and file size before saving, and allow fewer pixels when the form permits.",
    "Why does a phone photo look blocky at 10 KB?",
    "A large frame spreads very few bytes across millions of pixels. Crop to the subject first. For a small icon with flat colours, compare PNG with a reduced palette.",
  ],
  "compress-image-to-20kb": [
    "Compress Image to 20KB",
    "Compress Image to 20KB – Keep Small Graphics Clear",
    "Reduce a badge, logo or small photo toward 20 KB. Compare PNG colours and JPG edges while keeping control of the output dimensions.",
    "How can I preserve a transparent badge?",
    "Use PNG or WebP and inspect the outline on a contrasting background. JPG fills transparent pixels. A smaller PNG palette can help with flat artwork.",
  ],
  "compress-image-to-50kb": [
    "Compress Image to 50KB",
    "Compress Image to 50KB – JPG, PNG and WebP",
    "Try a 50 KB compression target without changing width or height. Compare output formats for a transparent graphic or a small website image.",
    "Can I keep the original width?",
    "Leave dimension reduction off for a fixed-width logo. If the result is too large, compare WebP and PNG using the original artwork.",
  ],
  "compress-image-to-100kb": [
    "Compress Image to 100KB",
    "Compress Image to 100KB – Product Photos and Web Images",
    "Prepare product photos for a 100 KB limit per image. Inspect textures and labels, compare file formats and save a smaller copy in your browser.",
    "Why is the ZIP larger than 100 KB?",
    "The limit applies to each picture. A gallery with four 90 KB photos still needs space for all four files and the ZIP directory.",
  ],
  "compress-image-to-200kb": [
    "Compress Image to 200KB",
    "Compress Image to 200KB – Detailed JPG, PNG and WebP",
    "Reduce an illustration or a detailed scan toward 200 KB. Keep small text sharp by comparing the original with the compressed result at full size.",
    "What if fine print looks fuzzy?",
    "Switch off dimension reduction and inspect the original scan at 100%. For diagrams with thin lines, try a limited-colour PNG before lowering JPEG quality.",
  ],
  "resize-signature-to-10kb": [
    "Resize Signature to 10KB",
    "Resize Signature to 10KB – Crop and Check Thin Strokes",
    "Fit a handwritten signature under a 10 KB cap where possible. Trim blank margins, adjust contrast and inspect every pen stroke before saving.",
    "How can I keep the dots above letters?",
    "Leave a narrow margin around the writing. Check the first and last strokes after cropping. For faint ink, rescan in even light before raising contrast.",
  ],
  "resize-signature-to-20kb": [
    "Resize Signature to 20KB",
    "Resize Signature to 20KB Online – JPG Signature Editor",
    "Crop a signature scan for a 20 KB maximum. Set the pixel box, preview the handwriting and compare the encoded size with the form limit.",
    "Is a 9 KB file acceptable?",
    "It fits a maximum of 20 KB. For a form that also requires at least 10 KB, set a minimum or choose the 10–20 KB range and check both boundaries.",
  ],
  "resize-signature-to-50kb": [
    "Resize Signature to 50KB",
    "Resize Signature to 50KB – Preserve Handwriting Detail",
    "Prepare a detailed signature for a 50 KB upload limit. Keep longer strokes in proportion and review the finished JPG at its actual dimensions.",
    "How do I avoid a stretched signature?",
    "Use padding around a long signature instead of pulling the letters taller. When the portal accepts a larger frame, increase the width and height together.",
  ],
  "passport-size-photo-50kb": [
    "Create a Passport Size Photo Under 50KB",
    "Passport Size Photo Maker 50KB – Crop and Resize",
    "Crop a portrait for a 50 KB limit. Adjust the 35 × 45 mm starting frame to your form, compare the face preview and check the exported JPG size.",
    "Can I use this for any passport office?",
    "Check the issuing authority’s current instructions. A 50 KB limit alone tells you nothing about the crop, head height, background or whether a printed photo is needed.",
  ],
  "passport-size-photo-100kb": [
    "Create a Passport Size Photo Under 100KB",
    "Passport Size Photo Maker 100KB – Preview and Save JPG",
    "Prepare a portrait with a 100 KB target. Review hair and eye detail, choose print or pixel dimensions and save one photo or a sheet of copies.",
    "Does the sheet also fit under 100 KB?",
    "The limit applies to one encoded portrait. A printable PDF contains page information too. Use the individual JPG for an image upload field.",
  ],
  "ssc-signature-resizer": [
    "SSC CGL 2026 Signature Resizer",
    "SSC CGL Signature Resizer 2026 – JPG 10–20KB",
    "Prepare an SSC CGL signature around 6 × 2 cm. Check the 10–20 KB JPG range and read the 2026 live photograph instructions before applying.",
    "Where is the SSC photo upload?",
    "CGL uses a live picture taken during the application. Use this editor for the signature scan and leave a small margin around the handwriting.",
  ],
  "rrb-photo-signature-resizer": [
    "RRB ALP 2026 Signature Resizer",
    "RRB ALP Signature Resizer 2026 – 30–49KB JPG",
    "Check your Railway ALP signature against CEN 01/2026. Centre it in the 35 × 20 mm box and verify the JPG size and minimum pixels.",
    "Why does a 140 × 60 image fail the size check?",
    "Those are lower pixel limits. A small, clean signature can still fall below 30 KB. Try a higher scan resolution and keep the same physical box.",
  ],
  "ibps-photo-signature-resizer": [
    "IBPS SO 2026 Photo and Signature Resizer",
    "IBPS SO Photo and Signature Resizer – CRP SPL XVI",
    "Prepare a 20–50 KB portrait and a 10–20 KB signature for IBPS Specialist Officers. Start with the preferred pixels and review both JPG files.",
    "Are these also the limits for the declaration?",
    "The handwritten declaration and thumb impression have separate fields. Check the annexure for each one before choosing files. Other IBPS notices can differ.",
  ],
  "sbi-photo-signature-resizer": [
    "SBI SCO 2026 Photo and Signature Resizer",
    "SBI SCO Photo and Signature Resizer – 2026–27/32",
    "Size the JPGs for SBI Specialist Cadre Officer notice 32. Check the 200 × 230 photo and 140 × 60 signature preferences before submission.",
    "Can I reuse these settings for SBI Clerk?",
    "Check the advertisement number first. This page is for CRPD/SCO/2026-27/32. Review both previews before submitting because the notice restricts later edits.",
  ],
  "gate-photo-signature-resizer": [
    "GATE 2027 Photo and Signature Resizer",
    "GATE 2027 Photo and Signature Resizer – GOAPS Limits",
    "Check GATE photo and signature JPGs against the GOAPS pixel ranges, aspect ratios and KB limits. Preview the crop before saving each image.",
    "Why is a signature rejected even inside the pixel range?",
    "Divide width by height. A 300 × 150 scan has a ratio of 2, below the required 2.75. A 450 × 150 crop gives 3. Check that the writing fills enough of the box.",
  ],
  "upsc-photo-signature-resizer": [
    "UPSC Civil Services 2026 Photo and Signature Resizer",
    "UPSC CSE 2026 Photo and Signature Resizer – CAF",
    "Frame a UPSC portrait and a scan of three signatures. Review the Civil Services notice and the CAF upload guide for file names and JPG limits.",
    "Should I upload three separate signatures?",
    "Place all three on one white sheet, one below the next. Crop around the group and inspect the top and bottom lines before saving signature.jpg.",
  ],
  "ojas-photo-signature-resizer": [
    "OJAS Gujarat Photo and Signature Resizer",
    "OJAS Gujarat Photo and Signature Resizer – 10–15KB",
    "Prepare a 36 × 50 mm portrait or a 75 × 25 mm signature for Gujarat OJAS. Check the 10–15 KB JPG range for each file separately.",
    "Does this also cover GPSC?",
    "GPSC has a separate portal. Confirm its own upload screen before reusing an OJAS image. Look closely at width and height because the signature is landscape.",
  ],
  "pan-card-photo-resizer": [
    "PAN Card Photo Resizer for Physical Form 93",
    "PAN Card Photo Resizer – Form 93, 35 × 45 mm",
    "Crop a white-background portrait for physical PAN Form 93. Prepare two printed copies and check the size at actual print scale.",
    "Is a photo upload required for Instant e-PAN?",
    "The Aadhaar e-KYC route is separate from physical Form 93. Check the application method before printing. For a paper form, measure one copy with a ruler.",
  ],
  "neet-photo-resizer": [
    "NEET UG 2026 Photo Resizer",
    "NEET UG Photo Resizer 2026 – 10–200KB JPG",
    "Prepare the NEET UG passport photo and check its 10–200 KB range. Inspect face coverage, ears and background before saving the JPG.",
    "Can I use the same crop for live capture?",
    "The live image is captured separately. For the saved portrait, check that a tight crop has not removed the ears or cut off the head.",
  ],
  "jee-main-photo-resizer": [
    "JEE Main 2026 Photo Resizer",
    "JEE Main Photo Resizer 2026 – JPG Photo and Signature",
    "Prepare the JEE Main colour portrait, check the 10–200 KB limit and switch to the 10–100 KB signature field. Review the 2026 bulletin.",
    "Does the Class X marksheet use these settings?",
    "That field takes a PDF with a separate 50–300 KB range. Keep all marks and identifiers readable and check the PDF size separately.",
  ],
  "cuet-photo-signature-resizer": [
    "CUET UG 2026 Photo and Signature Resizer",
    "CUET UG Photo and Signature Resizer 2026 – JPG Limits",
    "Check a CUET UG photo at 10–200 KB and signature at 10–50 KB. Create separate JPGs and review the NTA live photo step.",
    "Why does my 70 KB signature fail?",
    "It fits the photograph range but exceeds the signature ceiling. Switch to Signature and check that all ink remains visible after reducing the file.",
  ],
};
const preview: Record<string, Copy> = {
  "signature-resize-10-to-20kb": [
    "Resize Signature Between 10KB and 20KB",
    "Resize Signature Between 10KB and 20KB Online",
    "Check both size limits on a signature JPG. Adjust the crop and quality and compare actual bytes before you download.",
    "How do I fix an undersized scan?",
    "Start with more detail or raise the quality. A smaller scan is never padded with meaningless bytes.",
  ],
  "passport-size-photo-35x45-mm": [
    "Make a 35 × 45 mm Passport Photo",
    "35 × 45 mm Passport Photo Maker – Print at 300 DPI",
    "Crop a 35 × 45 mm portrait, check its pixel equivalent and create a sheet for printing at actual size.",
    "Why is the print too small?",
    "Disable fit-to-page scaling in the print dialog. Measure one portrait before cutting the sheet.",
  ],
  "resize-image-to-300x300": [
    "Resize Image to 300 × 300 Pixels",
    "Resize Image to 300×300 Pixels – Square Crop",
    "Create a square avatar with a centred crop. Preview the edges and verify that the saved image measures exactly 300 by 300 pixels.",
    "What happens to a landscape picture?",
    "Fill crops the sides to keep the centre in proportion. Crop manually first if the subject is off centre. Enlarging a small original can look soft.",
  ],
};
const eligible = new Set(getIndexableToolSeoEntries().map((t) => t.toolId));
export const PRESET_CATALOG = targets.map((target) => {
  const { slug, group, toolId, label, notice } = target;
  const pdf = COMPRESSION_TARGET_PAGES.find((p) => p.slug === slug);
  const image = IMAGE_TARGET_PAGES.find((p) => p.slug === slug);
  const copy = approved[slug] ?? preview[slug];
  const task = {
    pdf: "Compress PDF to",
    image: "Compress image to",
    photo: "Passport photo",
    signature: "Resize signature to",
    dimensions: "Resize image to",
    exam: "Photo and signature settings for",
  }[group];
  const h1 = pdf?.h1 ?? image?.h1 ?? copy?.[0] ?? task + " " + label;
  const allowed =
    eligible.has(toolId) &&
    (group !== "exam" ||
      Boolean(notice?.status === "verified" && notice.url && notice.checked));
  const indexable = allowed && Boolean(pdf || approved[slug]);
  const standalone = allowed && Boolean(indexable || preview[slug]);
  const path = standalone ? "/" + slug + "/" : "/" + toolId + "/";
  const question = copy?.[3] ?? "What should I check before saving?";
  const answer =
    copy?.[4] ??
    "Compare the actual dimensions, format and file size with the upload field.";
  const steps = pdf
    ? [
        "Choose the source PDF.",
        "Review the target and compression settings.",
        "Check the page count and legibility before downloading.",
      ]
    : (image?.steps ?? [
        notice
          ? "Confirm the notice and choose the matching upload field. Save each result before switching fields."
          : "Choose an original image and check the preset against your form.",
        group === "image"
          ? "Choose the output format and decide whether fewer pixels are acceptable."
          : group === "dimensions"
            ? "Use Fill for an exact centred crop. Change width and height for a custom size."
            : "Inspect the frame and adjust zoom or padding. Choose Custom size for different requirements.",
        "Create the file, review the preview and compare the bytes with your limit before downloading.",
      ]);
  return {
    ...target,
    id: slug,
    path,
    canonicalUrl: DOMAIN_CONFIG.canonicalOrigin + path,
    indexable,
    standalone,
    title: pdf?.seoTitle ?? image?.title ?? copy?.[1] ?? h1 + " | PDFToolkit",
    description:
      pdf?.metaDescription ??
      image?.description ??
      copy?.[2] ??
      h1 + ". Review your custom settings and save a local copy.",
    h1,
    primaryKeyword: pdf?.primaryKeyword ?? h1.toLowerCase(),
    secondaryKeywords: [label, toolId.replaceAll("-", " ")],
    steps,
    faqs: pdf?.faqs ?? [{ question, answer }],
    related: [
      toolId,
      group === "image"
        ? "resize-image"
        : group === "exam"
          ? "signature-resizer"
          : "exam-photo-signature-resizer",
    ],
    lastModified: pdf ? "2026-12-28" : "2026-12-22",
    aspectRatio:
      target.width && target.height ? target.width / target.height : undefined,
  };
});
export type PresetPage = (typeof PRESET_CATALOG)[number];
export const PRESET_PAGES = PRESET_CATALOG.filter((p) => p.standalone);
export const DYNAMIC_PRESETS = PRESET_PAGES.filter((p) => p.group !== "pdf");
export function presetHref(p: Target) {
  const page = PRESET_PAGES.find((x) => x.slug === p.slug);
  if (page) return page.path;
  const workspace = "/workspace/" + p.toolId + "/?";
  if (p.group === "pdf" || p.group === "image")
    return workspace + "target=" + p.maxKB + "&unit=kb";
  return workspace + "preset=" + p.slug;
}
