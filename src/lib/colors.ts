export type Swatch = { hex: string; locked: boolean };
export const modes = ["Analogous", "Complementary", "Triadic", "Split-complementary", "Monochrome"];
export const starters = [
  { name: "Almaty Dusk", colors: ["#7465A0", "#B5A6D0", "#F3E7D3", "#A9B9A0", "#344D43"] },
  { name: "Nordic Frost", colors: ["#243B53", "#627D98", "#A8C5D6", "#D9E8EF", "#F0F5F8"] },
  { name: "Terracotta Studio", colors: ["#8C3D32", "#C66B4E", "#E6A07C", "#F5DDC4", "#58634B"] },
  { name: "Matcha Latte", colors: ["#3C5035", "#71835B", "#A9B98C", "#E1DFC6", "#F5F1E5"] },
  { name: "Neon Arcade", colors: ["#241744", "#7041D9", "#E55BB4", "#51D6C3", "#F3E86C"] },
  { name: "Desert Sage", colors: ["#48584B", "#94A58A", "#C8C9AE", "#E7D8BC", "#B78363"] },
];
export function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function toHex(r: number, g: number, b: number) {
  return (
    "#" +
    [r, g, b]
      .map((v) =>
        Math.max(0, Math.min(255, Math.round(v)))
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
      .toUpperCase()
  );
}
export function hsl(hex: string): [number, number, number] {
  const [red, green, blue] = rgb(hex);
  const r = red / 255,
    g = green / 255,
    b = blue / 255;
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b),
    d = max - min,
    l = (max + min) / 2;
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
  }
  return [(h * 60 + 360) % 360, d ? (d / (1 - Math.abs(2 * l - 1))) * 100 : 0, l * 100];
}
export function fromHsl(h: number, s: number, l: number) {
  h = ((h % 360) + 360) % 360;
  s /= 100;
  l /= 100;
  const c = (1 - Math.abs(2 * l - 1)) * s,
    x = c * (1 - Math.abs(((h / 60) % 2) - 1)),
    m = l - c / 2;
  const v =
    h < 60
      ? [c, x, 0]
      : h < 120
        ? [x, c, 0]
        : h < 180
          ? [0, c, x]
          : h < 240
            ? [0, x, c]
            : h < 300
              ? [x, 0, c]
              : [c, 0, x];
  return toHex(((v[0] ?? 0) + m) * 255, ((v[1] ?? 0) + m) * 255, ((v[2] ?? 0) + m) * 255);
}
export function luminance(hex: string) {
  const [r = 0, g = 0, b = 0] = rgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a: string, b: string) {
  const x = luminance(a),
    y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
export function ink(hex: string) {
  return contrast(hex, "#FFFFFF") > contrast(hex, "#17251E") ? "#FFFFFF" : "#17251E";
}
export function colorName(hex: string) {
  const [h, s, l] = hsl(hex);
  if (s < 9) return l > 85 ? "Cloud White" : l < 20 ? "Soft Charcoal" : "Silver Gray";
  const family =
    h < 15
      ? "Rose"
      : h < 40
        ? "Terracotta"
        : h < 65
          ? "Sand"
          : h < 95
            ? "Lime"
            : h < 155
              ? "Sage"
              : h < 190
                ? "Teal"
                : h < 245
                  ? "Blue"
                  : h < 285
                    ? "Violet"
                    : h < 325
                      ? "Lavender"
                      : "Pink";
  return `${l < 30 ? "Deep" : l > 80 ? "Pale" : s < 35 ? "Muted" : l > 60 ? "Soft" : "Rich"} ${family}`;
}
export const steps = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
export function scale(hex: string) {
  const [h, s] = hsl(hex);
  const lights = [97, 94, 87, 77, 65, 54, 44, 35, 27, 19, 12];
  return steps.map((step, i) => ({ step, hex: fromHsl(h, s, lights[i] ?? 50) }));
}
export function generate(mode: string, palette: Swatch[], random = Math.random) {
  const anchor = palette.find((c) => c.locked);
  const base = anchor ? hsl(anchor.hex)[0] : random() * 360;
  const offsets =
    mode === "Complementary"
      ? [0, 15, 180, 195, 0]
      : mode === "Triadic"
        ? [0, 120, 240, 120, 240]
        : mode === "Split-complementary"
          ? [0, 150, 210, 150, 210]
          : mode === "Monochrome"
            ? [0, 0, 0, 0, 0]
            : [-35, -15, 0, 15, 35];
  const light = [42, 65, 90, 69, 26];
  return palette.map((c, i) =>
    c.locked
      ? c
      : {
          locked: false,
          hex: fromHsl(base + (offsets[i] ?? 0), 32 + random() * 25, light[i] ?? 50),
        },
  );
}
export function suggestFix(text: string, background: string) {
  if (contrast(text, background) >= 4.5) return text;
  const [h, s, l] = hsl(text);
  for (let d = 0.25; d <= 100; d += 0.25)
    for (const sign of [-1, 1]) {
      const next = l + sign * d;
      if (next < 0 || next > 100) continue;
      const candidate = fromHsl(h, s, next);
      if (contrast(candidate, background) >= 4.5) return candidate;
    }
  return contrast("#000000", background) > contrast("#FFFFFF", background) ? "#000000" : "#FFFFFF";
}
export const simulations = [
  "Normal vision",
  "Protanopia",
  "Deuteranopia",
  "Tritanopia",
  "Achromatopsia",
];
// Full-severity Machado et al. (2009) matrices, applied in linear sRGB.
const matrices: Record<string, number[][]> = {
  Protanopia: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  Deuteranopia: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  Tritanopia: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
};
export function simulate(hex: string, mode: string) {
  const linear = rgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  const matrix = matrices[mode];
  if (!matrix && mode !== "Achromatopsia") return hex;
  const values =
    mode === "Achromatopsia"
      ? [luminance(hex), luminance(hex), luminance(hex)]
      : (matrix ?? []).map((row) => row.reduce((n, v, i) => n + v * (linear[i] ?? 0), 0));
  const channels = values.map((v) => {
    v = Math.max(0, Math.min(1, v));
    return 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
  });
  return toHex(channels[0] ?? 0, channels[1] ?? 0, channels[2] ?? 0);
}
export function parseHash(hash: string): Swatch[] | null {
  const value = hash.replace(/^#/, "").replace(/^palette=/, "");
  const colors = value.split("-");
  return colors.length === 5 && colors.every((c) => /^[\da-f]{6}$/i.test(c))
    ? colors.map((c) => ({ hex: "#" + c.toUpperCase(), locked: false }))
    : null;
}
export function exportCode(format: string, palette: Swatch[]) {
  if (format === "CSS")
    return `/* Hue Lab · your next great interface */\n:root {\n${palette.map((c, i) => `  --color-${i + 1}: ${c.hex};`).join("\n")}\n}`;
  if (format === "SCSS")
    return `// Hue Lab palette\n${palette.map((c, i) => `$color-${i + 1}: ${c.hex};`).join("\n")}`;
  if (format === "JSON")
    return JSON.stringify(
      {
        colors: Object.fromEntries(
          palette.map((c, i) => [
            `color-${i + 1}`,
            { value: c.hex, type: "color", name: colorName(c.hex) },
          ]),
        ),
      },
      null,
      2,
    );
  return `// tailwind.config.js\nexport default {\n  theme: {\n    extend: {\n      colors: {\n${palette
    .map(
      (c, i) =>
        `        'palette-${i + 1}': {\n${scale(c.hex)
          .map((x) => `          ${x.step}: '${x.hex}',`)
          .join("\n")}\n        },`,
    )
    .join("\n")}\n      },\n    },\n  },\n};`;
}
