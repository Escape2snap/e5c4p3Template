#!/usr/bin/env node
/* Esc UI build: concatenate the layered sources into one stylesheet, emit a
   minified copy, ship fonts + icons + runtime, and report real byte sizes.
   Zero dependencies on purpose — `node scripts/build.mjs` is the whole build. */

import { mkdir, readFile, writeFile, copyFile, readdir, stat } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "src");
const dist = join(root, "dist");

const CSS_ORDER = [
  "00-fonts.css",
  "20-reset.css",
  "10-tokens.css",
  "30-base.css",
  "40-layout.css",
  "45-surface.css",
  "50-button.css",
  "55-field.css",
  "60-slider.css",
  "65-choice.css",
  "70-feedback.css",
  "75-list.css",
  "80-nav.css",
  "85-overlay.css",
  "90-data.css",
  "95-app.css",
  "99-utilities.css",
];

const banner = `/*! Esc UI v1.0.0 | hue-driven design system for small tools | MIT */\n`;

function minify(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{};,])\s*/g, "$1")
    .replace(/;}/g, "}")
    // The space before a pseudo-class can be a descendant combinator.
    .replace(/: +/g, ":")
    .trim();
}

const kb = (n) => `${(n / 1024).toFixed(1)} kB`;

async function main() {
  await mkdir(join(dist, "fonts"), { recursive: true });

  const parts = [];
  for (const file of CSS_ORDER) {
    const css = await readFile(join(src, "css", file), "utf8");
    parts.push(`/* ---- ${file} ---- */\n${css.trim()}\n`);
  }
  const css = banner + parts.join("\n");
  await writeFile(join(dist, "esc.css"), css);
  const min = banner + minify(css);
  await writeFile(join(dist, "esc.min.css"), min);

  // fonts
  const fonts = await readdir(join(src, "fonts"));
  for (const f of fonts) {
    if (!f.endsWith(".woff2")) continue;
    await copyFile(join(src, "fonts", f), join(dist, "fonts", f));
  }
  await copyFile(join(src, "fonts", "LICENSE-Roboto.txt"), join(dist, "fonts", "LICENSE-Roboto.txt"));
  await copyFile(join(src, "fonts", "LICENSE-JetBrainsMono.txt"), join(dist, "fonts", "LICENSE-JetBrainsMono.txt"));

  // icons: inline injection so <use href="#i-x"> works from file:// too
  const sprite = (await readFile(join(src, "icons", "icons.svg"), "utf8")).trim();
  const iconsJs = `/*! Esc UI icons | MIT */\n(function(){var s=${JSON.stringify(sprite)};function go(){if(document.getElementById("esc-icons"))return;var d=document.createElement("div");d.id="esc-icons";d.innerHTML=s;document.body.insertBefore(d,document.body.firstChild);}if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else go();})();\n`;
  await writeFile(join(dist, "icons.js"), iconsJs);

  // runtime
  const escJs = await readFile(join(src, "js", "esc.js"), "utf8");
  await writeFile(join(dist, "esc.js"), escJs);
  await copyFile(join(src, "js", "boot.js"), join(dist, "boot.js"));

  const report = [
    ["dist/esc.css", Buffer.byteLength(css)],
    ["dist/esc.css.gz", gzipSync(css).length],
    ["dist/esc.min.css", Buffer.byteLength(min)],
    ["dist/esc.min.css.gz", gzipSync(min).length],
    ["dist/esc.js", (await stat(join(dist, "esc.js"))).size],
    ["dist/icons.js", Buffer.byteLength(iconsJs)],
    ["dist/boot.js", (await stat(join(dist, "boot.js"))).size],
  ];
  console.log("Esc UI · build");
  for (const [name, size] of report) console.log(`  ${name.padEnd(20)} ${kb(size)}`);
  console.log(`  ${"fonts/".padEnd(20)} ${fonts.filter((f) => f.endsWith(".woff2")).length} files`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
