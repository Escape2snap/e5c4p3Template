#!/usr/bin/env node
/* Headless Chrome screenshots for visual review.
   node scripts/shot.mjs <url> <out.png> [width] [height] [extra-chrome-flags...]
   The URL can carry ?theme=dark&hue=180 to pin a variant. */

import { spawn } from "node:child_process";
import { mkdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { dirname, resolve } from "node:path";

const [, , url, out, w = "1440", h = "1100", ...extra] = process.argv;
if (!url || !out) {
  console.error("usage: shot.mjs <url> <out.png> [width] [height]");
  process.exit(1);
}
await mkdir(dirname(resolve(out)), { recursive: true });

const profile = join(tmpdir(), `esc-shot-${process.pid}-${Date.now()}`);

const args = [
  `--user-data-dir=${profile}`,
  "--headless=new",
  "--disable-gpu",
  "--hide-scrollbars",
  "--no-first-run",
  "--no-default-browser-check",
  "--force-device-scale-factor=1",
  "--force-prefers-reduced-motion",
  `--window-size=${w},${h}`,
  "--virtual-time-budget=2500",
  `--screenshot=${resolve(out)}`,
  ...extra,
  url,
];

const child = spawn("google-chrome", args, { stdio: ["ignore", "ignore", "pipe"] });
let err = "";
child.stderr.on("data", (d) => { err += d.toString(); });
child.on("close", async (code) => {
  await rm(profile, { recursive: true, force: true }).catch(() => {});
  const interesting = err.split("\n").filter((l) => /ERROR:.*(?:Uncaught|Syntax|Failed to load|net::ERR)/i.test(l)).slice(0, 8);
  if (interesting.length) console.log(interesting.join("\n"));
  console.log(code === 0 ? `shot → ${out}` : `chrome exited ${code}`);
  process.exit(code ?? 0);
});