#!/usr/bin/env node
/* Contrast audit for the hue engine.
   Every token pair below is evaluated for hues 0..345 step 15, in both schemes,
   and checked against WCAG 2.1 AA. Because lightness/chroma are constants and
   only hue moves, this is the invariant the whole colour system rests on. */

import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const css = await readFile(join(root, "src/css/10-tokens.css"), "utf8");

/* ---------- read `--esc-x: light-dark(a, b);` pairs ---------- */
function readTokens(source) {
  const out = {};
  const re = /--esc-([a-z0-9-]+):\s*light-dark\(/g;
  let m;
  while ((m = re.exec(source))) {
    let i = re.lastIndex;
    let depth = 1;
    const start = i;
    while (i < source.length && depth > 0) {
      if (source[i] === "(") depth++;
      else if (source[i] === ")") depth--;
      i++;
    }
    const body = source.slice(start, i - 1);
    // split on the first top-level comma
    let d = 0;
    let cut = -1;
    for (let k = 0; k < body.length; k++) {
      if (body[k] === "(") d++;
      else if (body[k] === ")") d--;
      else if (body[k] === "," && d === 0) { cut = k; break; }
    }
    if (cut > 0) out[m[1]] = { light: body.slice(0, cut).trim(), dark: body.slice(cut + 1).trim() };
  }
  return out;
}

/* ---------- resolve a token value for (hue, scheme) ---------- */
function resolve(raw, hue) {
  let v = raw
    .replace(/calc\(\s*var\(--esc-hue\)\s*([+-])\s*(\d+)\s*\)/g, (_, sign, n) =>
      String(sign === "+" ? hue + Number(n) : hue - Number(n)))
    .replace(/var\(--esc-hue\)/g, String(hue))
    .replace(/calc\(\s*([-\d.]+)\s*\*\s*var\(--esc-chroma\)\s*\)/g, "$1")
    .replace(/var\(--esc-chroma\)/g, "1");
  const m = v.match(/oklch\(\s*([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)(?:\s*\/\s*([-\d.]+))?\s*\)/);
  if (!m) return null;
  return { l: Number(m[1]), c: Number(m[2]), h: Number(m[3]), a: m[4] === undefined ? 1 : Number(m[4]) };
}

/* ---------- OKLCH → linear sRGB (with gamut mapping) ---------- */
const clamp01 = (x) => Math.min(1, Math.max(0, x));

function rawRgb({ l, chroma, h }) {
  const rad = (h * Math.PI) / 180;
  const a = chroma * Math.cos(rad);
  const b = chroma * Math.sin(rad);
  const l1 = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m1 = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s1 = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l1 - 3.3077115913 * m1 + 0.2309699292 * s1,
    -1.2684380046 * l1 + 2.6097574011 * m1 - 0.3413193965 * s1,
    -0.0041960863 * l1 - 0.7034186147 * m1 + 1.707614701 * s1,
  ];
}

/* Chromium-style gamut mapping: shrink chroma until the colour fits sRGB. */
function toLinear({ l, c, h }) {
  const eps = 0.0008;
  let chroma = Math.max(0, c);
  for (;;) {
    const rgb = rawRgb({ l, chroma, h });
    if (rgb.every((x) => x >= -eps && x <= 1 + eps)) return rgb.map(clamp01);
    chroma -= 0.002;
    if (chroma <= 0) return rawRgb({ l, chroma: 0, h }).map(clamp01);
  }
}

const srgb = (x) => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);
const luminance = (lin) => 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
const ratio = (a, b) => {
  const l1 = luminance(toLinear(a));
  const l2 = luminance(toLinear(b));
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
};

/* ---------- what to audit ---------- */
const PAIRS = [
  ["fg", "surface", 4.5], ["fg", "bg", 4.5], ["fg", "float", 4.5],
  ["fg-2", "surface", 4.5], ["fg-2", "bg", 4.5], ["fg-2", "float", 4.5],
  ["fg-3", "surface", 3], ["fg-3", "bg", 3],
  ["accent-fg", "bg", 4.5], ["accent-fg", "surface", 4.5],
  ["on-accent", "accent", 4.5], ["on-accent", "accent-hover", 4.5], ["on-accent", "accent-active", 4.5],
  ["accent-soft-fg", "accent-soft", 4.5], ["accent-soft-fg", "accent-soft-hover", 4.5],
  ["ok-fg", "ok-soft", 4.5], ["warn-fg", "warn-soft", 4.5],
  ["danger-fg", "danger-soft", 4.5], ["info-fg", "info-soft", 4.5],
  ["inv-fg", "inv-bg", 4.5],
];

const tokens = readTokens(css);
const HUES = Array.from({ length: 24 }, (_, i) => i * 15);
let failed = 0;
const rows = [];

for (const [fgName, bgName, target] of PAIRS) {
  const fgTok = tokens[fgName];
  const bgTok = tokens[bgName];
  if (!fgTok || !bgTok) {
    rows.push([`${fgName}/${bgName}`, target, "—", "—", "missing token", false]);
    failed++;
    continue;
  }
  const worst = {};
  for (const scheme of ["light", "dark"]) {
    let min = Infinity;
    let at = 0;
    for (const hue of HUES) {
      const fg = resolve(fgTok[scheme], hue);
      const bg = resolve(bgTok[scheme], hue);
      if (!fg || !bg) { min = NaN; break; }
      const r = ratio(fg, bg);
      if (r < min) { min = r; at = hue; }
    }
    worst[scheme] = { min, at };
  }
  const ok = worst.light.min >= target && worst.dark.min >= target;
  if (!ok) failed++;
  rows.push([
    `${fgName} / ${bgName}`,
    target.toFixed(1),
    `${worst.light.min.toFixed(2)} @${worst.light.at}`,
    `${worst.dark.min.toFixed(2)} @${worst.dark.at}`,
    ok ? "pass" : "FAIL",
    ok,
  ]);
}

const pad = (s, n) => String(s).padEnd(n);
const padS = (s, n) => String(s).padStart(n);
console.log("Esc UI · contrast audit (WCAG 2.1 AA, worst hue in 0–345°)\n");
console.log(pad("pair", 34) + padS("min", 6) + padS("light", 14) + padS("dark", 14) + "  result");
console.log("-".repeat(78));
for (const [pair, target, light, dark, result, ok] of rows) {
  console.log(pad(pair, 34) + padS(target, 6) + padS(light, 14) + padS(dark, 14) + "  " + (ok ? "✓ " + result : "✗ " + result));
}
console.log("-".repeat(78));
if (failed) {
  console.log(`${failed} pair(s) below target.`);
  process.exitCode = 1;
} else {
  console.log("all pairs pass for every hue in both schemes.");
}