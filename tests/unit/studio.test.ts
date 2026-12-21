import { describe, expect, it } from "vitest";
import {
  dimensionError,
  fileRange,
  notices,
  activeRule,
  photos,
  pixels,
  sheetPlan,
} from "../../apps/web/src/components/studio/presets";
import { bounds, resolution } from "../../apps/web/src/components/studio/image";

describe("Phase 7 output rules", () => {
  it("rounds only the final dimensions at print resolution", () => {
    expect(
      photos.map(([w, h, u]) => [pixels(w, u, 300), pixels(h, u, 300)]),
    ).toEqual([
      [413, 531],
      [295, 413],
      [354, 472],
      [600, 600],
      [300, 300],
      [236, 295],
      [472, 591],
      [200, 230],
    ]);
    expect(pixels(3.5, "cm", 600)).toBe(827);
    expect(pixels(1, "in", 96)).toBe(96);
  });
  it("fits whole photos inside margins on every paper", () => {
    for (const p of ["4 × 6 in", "5 × 7 in", "A4", "Letter"] as const) {
      const sheet = sheetPlan(p, 35, 45, 5, 2);
      expect(sheet.cols * 37 - 2 + 10).toBeLessThanOrEqual(sheet.w);
      expect(sheet.rows * 47 - 2 + 10).toBeLessThanOrEqual(sheet.h);
      expect(sheet.count).toBeGreaterThan(0);
    }
    expect(sheetPlan("A4", 35, 45, 5, 2).count).toBe(30);
    expect(sheetPlan("Letter", 500, 400, 3, 2).count).toBe(0);
  });
  it("validates actual byte boundaries", () => {
    for (const n of [10000, 20000]) expect(fileRange(n, 10, 20)).toBe("");
    expect(fileRange(9999, 10, 20)).toContain("smaller");
    expect(fileRange(20001, 10, 20)).toContain("exceeds");
    expect(fileRange(20001, 0, 0)).toBe("");
  });
  it("requires a source for each configured exam and no inferred rules for others", () => {
    for (const n of notices) {
      if (n.status === "manual") {
        expect(n.photo ?? n.signature).toBeUndefined();
        continue;
      }
      expect(n.url).toMatch(/^https:/);
      expect(n.checked).toBeTruthy();
      if (n.type === "exam") expect(n.name).toContain(String(n.year));
    }
    expect(notices.find((n) => n.name.includes("IBPS PO"))?.status).toBe(
      "historical",
    );
    expect(notices.find((n) => n.name.includes("SSC CGL"))?.live).toBe("only");
    for (const notice of notices)
      for (const signature of [true, false]) {
        expect(activeRule(notice, signature)).toEqual(
          notice.status === "verified"
            ? signature
              ? notice.signature
              : notice.photo
            : undefined,
        );
      }
    const gate = notices.find((n) => n.name === "GATE 2027")!;
    expect(dimensionError(200, 260, gate.photo)).toBe("");
    expect(dimensionError(260, 200, gate.photo)).toBeTruthy();
    expect(dimensionError(250, 180, gate.signature)).toBeTruthy();
    expect(dimensionError(580, 180, gate.signature)).toBe("");
  });
  it("guards large canvases and invalid density", () => {
    expect(() => bounds(4032, 3024, 16)).not.toThrow();
    expect(() => bounds(8000, 6000, 16)).toThrow();
    expect(() => resolution(new Uint8Array(), 0)).toThrow();
  });
});
