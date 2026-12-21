import { notices, type Unit, type Notice } from "./application-notices";

export type TargetGroup =
  "pdf" | "image" | "photo" | "signature" | "exam" | "dimensions";
export type Target = {
  slug: string;
  group: TargetGroup;
  toolId: string;
  label: string;
  minKB?: number;
  maxKB?: number;
  width?: number;
  height?: number;
  unit?: Unit;
  dpi?: number;
  notice?: Notice;
  formats: readonly string[];
};
export function fileSize(kb: number) {
  const unit = kb >= 1000 ? "MB" : "KB",
    value = unit === "MB" ? kb / 1000 : kb;
  return { unit, value, label: value + " " + unit } as const;
}
function sizes(group: "pdf" | "image", values: number[]): Target[] {
  return values.map((maxKB) => {
    const { label } = fileSize(maxKB);
    const toolId = "compress-" + group;
    return {
      group,
      toolId,
      maxKB,
      label,
      formats: group === "pdf" ? ["PDF"] : ["JPG", "PNG", "WebP"],
      slug: toolId + "-to-" + label.replace(" ", "").toLowerCase(),
    };
  });
}
export const pdfTargets = sizes(
  "pdf",
  [20, 50, 100, 150, 200, 250, 300, 400, 500, 1000, 2000, 5000, 10000],
);
export const imageTargets = sizes(
  "image",
  [
    5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 100, 150, 200, 250, 300, 500, 1000,
    2000,
  ],
);
export const pixelTargets: Target[] = [
  ...[100, 200, 300, 400, 500, 512, 800, 1080].map((n) => [n, n] as const),
  [1280, 720] as const,
  [1920, 1080] as const,
].map(([width, height]) => ({
  group: "dimensions",
  toolId: "resize-image",
  slug: "resize-image-to-" + width + "x" + height,
  width,
  height,
  unit: "px",
  label: width + " × " + height,
  formats: ["JPG", "PNG", "WebP"],
}));
function studio(
  group: "photo" | "signature",
  slug: string,
  width: number,
  height: number,
  unit: Unit,
  maxKB?: number,
  minKB = 0,
): Target {
  return {
    group,
    slug,
    toolId:
      group === "photo" ? "passport-size-photo-maker" : "signature-resizer",
    width,
    height,
    unit,
    minKB,
    maxKB,
    dpi: 300,
    formats: ["JPG", "PNG"],
    label: maxKB
      ? (minKB ? minKB + "–" : "") + maxKB + " KB"
      : width + " × " + height + " " + unit,
  };
}
export const photoTargets = [
  ...[10, 20, 30, 40, 50, 100, 150, 200].map((kb) =>
    studio("photo", "passport-size-photo-" + kb + "kb", 35, 45, "mm", kb),
  ),
  studio("photo", "passport-size-photo-35x45-mm", 35, 45, "mm"),
  studio("photo", "passport-size-photo-2x2-inch", 2, 2, "in"),
  studio("photo", "photo-resize-200x230", 200, 230, "px"),
  studio("photo", "photo-resize-600x600", 600, 600, "px"),
];
export const signatureTargets = [
  ...[5, 10, 15, 20, 30, 50, 100].map((kb) =>
    studio("signature", "resize-signature-to-" + kb + "kb", 450, 150, "px", kb),
  ),
  studio("signature", "signature-resize-10-to-20kb", 450, 150, "px", 20, 10),
  studio("signature", "signature-resize-20-to-50kb", 600, 200, "px", 50, 20),
  studio("signature", "signature-resize-140x60", 140, 60, "px"),
  studio("signature", "signature-resize-150x50", 150, 50, "px"),
  studio("signature", "signature-resize-200x80", 200, 80, "px"),
];
export const examTargets: Target[] = notices.flatMap((notice) => {
  const rule = notice.photo ?? notice.signature;
  if (
    !notice.slug ||
    !rule ||
    !notice.url ||
    !notice.checked ||
    notice.status !== "verified"
  )
    return [];
  return [
    {
      group: "exam",
      slug: notice.slug,
      toolId: "exam-photo-signature-resizer",
      label: notice.name,
      notice,
      width: rule.size[0],
      height: rule.size[1],
      unit: rule.unit,
      minKB: rule.kb?.[0],
      maxKB: rule.kb?.[1],
      dpi: 300,
      formats: notice.format ? ["JPG"] : ["JPG", "PNG"],
    },
  ];
});
// Keep unverified candidates out of static routes and the sitemap.
export const manualApplications: Target[] = [
  {
    group: "exam",
    slug: "gpsc-photo-signature-resizer",
    toolId: "exam-photo-signature-resizer",
    label: "GPSC",
    formats: ["JPG", "PNG"],
    notice: notices.find((n) => n.name === "GPSC"),
  },
];
export const targets = [
  ...pdfTargets,
  ...imageTargets,
  ...photoTargets,
  ...signatureTargets,
  ...pixelTargets,
  ...examTargets,
  ...manualApplications,
];
