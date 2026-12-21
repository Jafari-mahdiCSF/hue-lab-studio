# Hue Lab

**Color palettes that pass accessibility checks.**

Hue Lab is a palette and accessibility workspace for designers and frontend developers. Generate harmonious palettes, check real WCAG contrast, see how colours hold up for colour-blind users and export tokens you can drop straight into a project.

**Live:** [mahdijafari.online/projects/hue-lab](https://mahdijafari.online/projects/hue-lab/)

![Screenshot](docs/screenshot.webp)

## Features

- Palette generator with five harmony modes (analogous, complementary, triadic, split-complementary, monochrome)
- Lock, edit, reorder and copy swatches, with readable colour names
- Tailwind-style 50–950 tint and shade scale for any colour
- WCAG 2.1 contrast checker with AA/AAA badges and a "suggest a fix" button
- Contrast matrix for every pair in the palette
- Colour-blindness previews (protanopia, deuteranopia, tritanopia, achromatopsia)
- Live UI preview themed from the palette, in light and dark
- Export to CSS variables, Tailwind config, JSON tokens and SCSS
- Undo / redo, saved palettes and shareable links

## Why I built it

Most palette generators stop at "looks nice". I wanted a tool that also answers "can people actually read this?" before the colours ever reach a design file.

## Key decisions

- **Colour maths from scratch.** Conversions, relative luminance, contrast ratios and colour-blindness simulation are implemented in [`src/lib/colors.ts`](src/lib/colors.ts) without a colour library, with unit tests for the WCAG formulas.
- **Fixes, not just failures.** When a pair fails contrast, the checker suggests the nearest shade that passes instead of only showing a red badge.
- **Local and shareable.** Palettes are saved to `localStorage` and encoded in the URL, so a link reopens the exact palette.

## Tech

React 19 · TypeScript · Vite · Tailwind CSS · Radix UI · Vitest

## Getting started

```sh
npm install
npm run dev
npm test
npm run build
```

Set `BASE_PATH` to build for a sub-folder, e.g. `BASE_PATH=/projects/hue-lab/ npm run build`.

---

Built by [Mahdi Jafari](https://mahdijafari.online).
