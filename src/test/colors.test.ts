import { describe, it, expect } from "vitest";
import {
  contrast,
  fromHsl,
  generate,
  hsl,
  luminance,
  parseHash,
  scale,
  simulate,
  suggestFix,
  exportCode,
} from "@/lib/colors";
describe("WCAG 2.1 color calculations", () => {
  it("computes the known 21:1 black-white ratio", () => {
    expect(contrast("#000000", "#FFFFFF")).toBeCloseTo(21, 8);
    expect(luminance("#FFFFFF")).toBeCloseTo(1, 8);
  });
  it("uses gamma-corrected relative luminance", () => {
    expect(contrast("#777777", "#FFFFFF")).toBeCloseTo(4.478, 3);
    expect(contrast("#FFFFFF", "#777777")).toBe(contrast("#777777", "#FFFFFF"));
  });
  it("suggests an AA-passing text color on light and mid-tone backgrounds", () => {
    for (const bg of ["#FFFFFF", "#7465A0", "#777777", "#000000"])
      expect(contrast(suggestFix(bg, bg), bg)).toBeGreaterThanOrEqual(4.5);
  });
  it("leaves an already passing pair unchanged", () =>
    expect(suggestFix("#000000", "#FFFFFF")).toBe("#000000"));
  it("round-trips HSL primary colors", () => {
    expect(hsl("#FF0000")).toEqual([0, 100, 50]);
    expect(fromHsl(120, 100, 50)).toBe("#00FF00");
  });
  it("preserves locked colors for every harmony", () => {
    for (const mode of [
      "Analogous",
      "Complementary",
      "Triadic",
      "Split-complementary",
      "Monochrome",
    ]) {
      const p = generate(
        mode,
        [
          { hex: "#1E3A8A", locked: true },
          ...Array.from({ length: 4 }, () => ({ hex: "#FFFFFF", locked: false })),
        ],
        () => 0.5,
      );
      expect(p[0]).toEqual({ hex: "#1E3A8A", locked: true });
      expect(p).toHaveLength(5);
      expect(p.every((c) => /^#[\dA-F]{6}$/.test(c.hex))).toBe(true);
    }
  });
  it("builds all eleven descending lightness steps", () => {
    const s = scale("#7465A0");
    expect(s.map((x) => x.step)).toEqual([50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]);
    for (let i = 1; i < s.length; i++)
      expect(luminance(s[i]?.hex ?? "")).toBeLessThan(luminance(s[i - 1]?.hex ?? ""));
  });
  it("restores only valid five-color hashes", () => {
    expect(parseHash("#palette=7465A0-B5A6D0-F3E7D3-A9B9A0-344D43")).toHaveLength(5);
    expect(parseHash("#preview")).toBeNull();
    expect(parseHash("#palette=garbage")).toBeNull();
  });
  it("simulates achromatopsia as equal-channel gray", () => {
    const c = simulate("#FF0000", "Achromatopsia");
    expect(c.slice(1, 3)).toBe(c.slice(3, 5));
    expect(c.slice(3, 5)).toBe(c.slice(5, 7));
    expect(simulate("#FF0000", "Normal vision")).toBe("#FF0000");
  });
  it("exports valid JSON and every Tailwind scale", () => {
    const p = Array.from({ length: 5 }, () => ({ hex: "#7465A0", locked: false }));
    expect(JSON.parse(exportCode("JSON", p)).colors["color-1"].value).toBe("#7465A0");
    expect(exportCode("Tailwind", p)).toContain("extend:");
    expect(exportCode("Tailwind", p)).toContain("950: '");
  });
});
