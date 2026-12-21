import type { Unit, Size, Rule } from "@pdftoolkit/tool-registry";
export {
  activeRule,
  notices,
  matchesNotice,
  type Unit,
  type Size,
  type Rule,
  type Notice,
} from "@pdftoolkit/tool-registry";
export const mm = (unit: Unit, dpi: number) =>
  ({ px: 25.4 / dpi, mm: 1, cm: 10, in: 25.4 })[unit];
export function pixels(value: number, unit: Unit, dpi: number) {
  return unit === "px"
    ? Math.round(value)
    : Math.round((value * mm(unit, dpi) * dpi) / 25.4);
}
export const photos: [number, number, Unit][] = [
  [35, 45, "mm"],
  [25, 35, "mm"],
  [30, 40, "mm"],
  [2, 2, "in"],
  [1, 1, "in"],
  [20, 25, "mm"],
  [40, 50, "mm"],
  [200, 230, "px"],
];
export const signatures: [number, number, Unit][] = [
  [140, 60, "px"],
  [150, 50, "px"],
  [200, 80, "px"],
  [300, 100, "px"],
  [250, 80, "px"],
  [450, 150, "px"],
];
export function dimensionError(w: number, h: number, r?: Rule) {
  if (r?.min && (w < r.min[0] || h < r.min[1]))
    return "This image is smaller than the required dimensions.";
  if (r?.max && (w > r.max[0] || h > r.max[1]))
    return "Reduce the width or height to fit the permitted dimensions.";
  if (r?.ratio && (w / h < r.ratio[0] || w / h > r.ratio[1]))
    return (
      "Width divided by height must be between " + r.ratio.join(" and ") + "."
    );
  return "";
}
export const papers = {
  A4: [210, 297],
  Letter: [215.9, 279.4],
  "4 × 6 in": [101.6, 152.4],
  "5 × 7 in": [127, 177.8],
} satisfies Record<string, Size>;
export function sheetPlan(
  paper: keyof typeof papers,
  width: number,
  height: number,
  margin: number,
  gap: number,
) {
  const [w, h] = papers[paper];
  const cols = Math.max(
    0,
    Math.floor((w - 2 * margin + gap + 1e-8) / (width + gap)),
  );
  const rows = Math.max(
    0,
    Math.floor((h - 2 * margin + gap + 1e-8) / (height + gap)),
  );
  return { w, h, width, height, gap, cols, rows, count: rows * cols };
}
export function fileRange(bytes: number, min: number, max: number) {
  if (max && bytes > max * 1000)
    return "Your file exceeds the permitted upload size. Increase the limit or reduce the dimensions if allowed.";
  if (bytes < min * 1000)
    return "Your file is smaller than the application's minimum requirement. Try higher quality or a more detailed original.";
  return "";
}
