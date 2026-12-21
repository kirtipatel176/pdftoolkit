export type Unit = "px" | "mm" | "cm" | "in";
export type Size = [number, number];
export type Rule = {
  size: Size;
  unit: Unit;
  min?: Size;
  max?: Size;
  ratio?: Size;
  kb?: Size;
  guidance: string;
  kind: "general" | "preferred" | "physical" | "range";
};
export interface Notice {
  name: string;
  authority?: string;
  slug?: string;
  supplement?: string;
  year?: number;
  version?: string;
  url?: string;
  checked?: string;
  status: "manual" | "verified" | "historical";
  type: "service" | "exam";
  info?: string;
  photo?: Rule;
  signature?: Rule;
  live?: "only" | "additional";
  format?: "jpg";
}
export function activeRule(notice: Notice, signature: boolean) {
  if (notice.status !== "verified") return undefined;
  return signature ? notice.signature : notice.photo;
}

const checked = "2026-12-11";
export function matchesNotice(n: Notice, query: string) {
  const normalized = query.trim().toLowerCase();
  if (normalized === "aadhaar") return n.name.startsWith("Aadhaar");
  return n.name.toLowerCase().includes(normalized);
}
const manual = (name: string, type: Notice["type"]): Notice => ({
  name,
  type,
  status: "manual",
});
const bankPhoto: Rule = {
  size: [200, 230],
  unit: "px",
  kind: "preferred",
  kb: [20, 50],
  guidance:
    "Use a recent colour portrait with even lighting. The pixel dimensions are preferred.",
};
const bankSignature: Rule = {
  size: [140, 60],
  unit: "px",
  kind: "preferred",
  kb: [10, 20],
  guidance:
    "Sign normally in black ink on white paper. Avoid block capitals. The pixel dimensions are preferred.",
};
function nta(
  name: string,
  slug: string,
  url: string,
  guidance: string,
  max: number,
): Notice {
  return {
    name,
    slug,
    url,
    checked,
    year: 2026,
    type: "exam",
    status: "verified",
    authority: "NTA",
    version: "2026 information bulletin",
    live: "additional",
    format: "jpg",
    photo: {
      size: [413, 531],
      unit: "px",
      kind: "general",
      kb: [10, 200],
      guidance,
    },
    signature: {
      size: [600, 200],
      unit: "px",
      kind: "general",
      kb: [10, max],
      guidance:
        "Crop the scan around the whole signature. Check fine pen strokes at full size.",
    },
  };
}
export const notices: Notice[] = [
  manual("Custom size", "service"),
  ...["Aadhaar enrolment", "Aadhaar biometric update"].map((name): Notice => ({
    name,
    authority: "UIDAI",
    type: "service",
    status: "verified",
    checked,
    url: "https://uidai.gov.in/hi/aadhaar-app-faq",
    info: "UIDAI captures biometric photos at an authorised Aadhaar enrolment or update centre. You do not need a separate photograph for a biometric update.",
  })),
  {
    name: "Instant e-PAN through Aadhaar",
    authority: "Income Tax Department",
    type: "service",
    status: "verified",
    checked,
    url: "https://www.incometax.gov.in/iec/foportal/help/e-filing-generate-instant-e-pan-faq",
    info: "Instant e-PAN through Aadhaar e-KYC needs no separate photo or signature upload.",
  },
  {
    name: "PAN Form 93 • physical",
    slug: "pan-card-photo-resizer",
    type: "service",
    authority: "Protean",
    version: "Form 93",
    status: "verified",
    checked,
    url: "https://tinpan.proteantech.in/downloads/pan/download/Form%2093.pdf#page=4",
    photo: {
      size: [35, 45],
      unit: "mm",
      kind: "physical",
      guidance:
        "Print two recent colour portraits on a white background. Follow Form 93 for signing.",
    },
  },
  ...[
    "PAN online scanned application • check provider",
    "Custom PAN upload dimensions",
    "Indian Passport • check location and application type",
    "Voter ID • check ECI form",
    "Driving licence • check state",
  ].map((n) => manual(n, "service")),
  {
    name: "GATE 2027",
    slug: "gate-photo-signature-resizer",
    type: "exam",
    authority: "IIT Madras",
    supplement: "https://gate2027.iitm.ac.in/required_documents",
    year: 2027,
    version: "GOAPS photo and signature instructions",
    checked,
    status: "verified",
    url: "https://gate2027.iitm.ac.in/photograph_and_signature",
    format: "jpg",
    live: "additional",
    photo: {
      size: [413, 531],
      unit: "px",
      kind: "range",
      min: [200, 260],
      max: [530, 690],
      ratio: [0.66, 0.89],
      kb: [5, 600],
      guidance:
        "Colour portrait, plain white background. Face should occupy 60–70% of the image. Look straight ahead, avoid shadows and glare.",
    },
    signature: {
      size: [450, 150],
      unit: "px",
      kind: "range",
      min: [250, 80],
      max: [580, 180],
      ratio: [2.75, 3.75],
      kb: [3, 300],
      guidance:
        "Use black or dark blue ink on white paper. Handwriting should occupy 70–80% of the frame. Do not use a digital signature.",
    },
  },
  {
    name: "SSC CGL 2026",
    slug: "ssc-signature-resizer",
    type: "exam",
    authority: "SSC",
    year: 2026,
    version: "21 May 2026",
    checked,
    status: "verified",
    url: "https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_adv_cgl_2026.pdf#page=18",
    format: "jpg",
    live: "only",
    signature: {
      size: [60, 20],
      unit: "mm",
      kind: "physical",
      kb: [10, 20],
      guidance:
        "Scan a clear handwritten signature. Aim for approximately 60 × 20 mm.",
    },
  },
  {
    name: "IBPS PO XV • 2025 historical reference",
    type: "exam",
    authority: "IBPS",
    year: 2025,
    version: "CRP PO XV",
    checked,
    status: "historical",
    url: "https://www.ibps.in/wp-content/uploads/Detailed-Notification_CRP-PO-XV_10.7.25.pdf#page=38",
    format: "jpg",
    live: "additional",
    photo: {
      size: [200, 230],
      unit: "px",
      kind: "preferred",
      kb: [20, 50],
      guidance:
        "Recent colour photo against a light background. The dimensions are preferred.",
    },
    signature: {
      size: [140, 60],
      unit: "px",
      kind: "preferred",
      kb: [10, 20],
      guidance: "Use black ink on white paper. The dimensions are preferred.",
    },
  },
  {
    name: "RRB ALP 2026",
    slug: "rrb-photo-signature-resizer",
    type: "exam",
    year: 2026,
    authority: "Railway Recruitment Boards",
    version: "CEN 01/2026 §13.5.1",
    checked,
    status: "verified",
    live: "only",
    format: "jpg",
    url: "https://www.rrbcdg.gov.in/uploads/2026/01-ALP/012026ALP-CEN.pdf#page=18",
    signature: {
      size: [35, 20],
      unit: "mm",
      kind: "physical",
      min: [140, 60],
      kb: [30, 49],
      guidance:
        "Centre joined handwriting in the 35 × 20 mm box. Use black ink on white paper and scan at 100 DPI or higher.",
    },
  },
  {
    name: "OJAS Gujarat • upload instructions 2026",
    slug: "ojas-photo-signature-resizer",
    authority: "Gujarat OJAS",
    type: "exam",
    year: 2026,
    status: "verified",
    checked,
    format: "jpg",
    url: "https://ojas.gujarat.gov.in/jobupload.aspx",
    photo: {
      size: [36, 50],
      unit: "mm",
      kind: "physical",
      kb: [10, 15],
      guidance:
        "Keep the portrait upright. Compare your latest examination notification with the OJAS upload instructions.",
    },
    signature: {
      size: [75, 25],
      unit: "mm",
      kind: "physical",
      kb: [10, 15],
      guidance:
        "Scan black or blue ink on white paper. Check your latest examination notification for any exceptions.",
    },
  },
  {
    name: "IBPS SO 2026",
    slug: "ibps-photo-signature-resizer",
    authority: "IBPS",
    type: "exam",
    version: "CRP SPL XVI",
    year: 2026,
    checked,
    status: "verified",
    live: "additional",
    format: "jpg",
    url: "https://ibps.in/wp-content/uploads/Detailed-Notification-CRP-SPL-XVI_Final_V1_30.06.2026.pdf#page=44",
    photo: bankPhoto,
    signature: bankSignature,
  },
  {
    name: "SBI SCO 2026",
    slug: "sbi-photo-signature-resizer",
    authority: "State Bank of India",
    type: "exam",
    version: "CRPD/SCO/2026-27/32",
    year: 2026,
    checked,
    status: "verified",
    live: "additional",
    format: "jpg",
    url: "https://sbi.bank.in/documents/77530/57941334/30112026_Detail_%2BADV_CRPD_SCO_2026_27_32.pdf/d805baf5-13d7-3374-429c-f72596f259b1?t=1796019459598#page=10",
    photo: bankPhoto,
    signature: bankSignature,
  },
  {
    name: "UPSC Civil Services 2026",
    slug: "upsc-photo-signature-resizer",
    authority: "UPSC",
    type: "exam",
    version: "CSE 2026 notice",
    year: 2026,
    checked,
    status: "verified",
    live: "additional",
    format: "jpg",
    url: "https://www.upsc.gov.in/sites/default/files/Notif-CSP-2026-Engl-060226Rev.pdf#page=2",
    supplement:
      "https://upsconline.nic.in/ngrp/assets/PDF/instruction-photo-signature-upload-upsc.pdf",
    photo: {
      size: [413, 531],
      unit: "px",
      kind: "general",
      kb: [20, 200],
      guidance:
        "Use a colour portrait on white. Centre the face with both ears visible and aim for 75% coverage. Save as photo.jpg.",
    },
    signature: {
      size: [400, 400],
      unit: "px",
      min: [350, 350],
      max: [500, 500],
      kind: "range",
      kb: [20, 100],
      guidance:
        "Sign three times vertically in black on white. Keep all three signatures in one scan. Save as signature.jpg.",
    },
  },
  nta(
    "NEET UG 2026",
    "neet-photo-resizer",
    "https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/02/202602231394640855.pdf#page=21",
    "Use a recent passport photo on white with ears visible. Aim for 80% face coverage without a mask.",
    100,
  ),
  nta(
    "JEE Main 2026",
    "jee-main-photo-resizer",
    "https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2025/11/202511021649722475.pdf#page=10",
    "Use a recent colour photo against white. Keep the ears visible and the face uncovered at 80% of the frame.",
    100,
  ),
  nta(
    "CUET UG 2026",
    "cuet-photo-signature-resizer",
    "https://cdnbbsr.s3waas.gov.in/s3d1a21da7bca4abff8b0b61b87597de73/uploads/2026/01/202601031633478370.pdf#page=10",
    "Check the uploaded photograph for sharp detail and use the separate live capture option on the application portal.",
    50,
  ),
  ...[
    "SSC CHSL",
    "SSC MTS",
    "SSC GD",
    "SSC CPO",
    "UPSC NDA",
    "UPSC CDS",
    "RRB NTPC",
    "RRB Group D",
    "Railway recruitment",
    "IBPS Clerk / CSA",
    "IBPS RRB",
    "SBI PO",
    "SBI Clerk",
    "RBI Assistant",
    "RBI Grade B",
    "JEE Advanced",
    "CUET PG",
    "CAT",
    "CMAT",
    "UGC NET",
    "CTET",
    "CLAT",
    "GPSC",
    "GSSSB",
    "Gujarat Police",
    "Talati",
    "Junior Clerk",
    "Gujarat TET",
    "Gujarat High Court recruitment",
  ].map((n) => manual(n, "exam")),
];
