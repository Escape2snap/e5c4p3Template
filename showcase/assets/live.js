/* Docs-only helpers: live token read-outs, hue ramps, icon copy. */

const root = document.documentElement;

function cssValue(name) {
  return getComputedStyle(root).getPropertyValue(name).trim();
}

const probe = document.createElement("canvas");
probe.width = 1;
probe.height = 1;
const probeCtx = probe.getContext("2d", { willReadFrequently: true });

/* Chrome reports computed colours in their authored space (oklch, color(srgb…)),
   so read the real pixel instead of parsing the string. */
function toHex(color) {
  if (!color) return "";
  probeCtx.clearRect(0, 0, 1, 1);
  probeCtx.fillStyle = "#000";
  probeCtx.fillStyle = color;
  probeCtx.fillRect(0, 0, 1, 1);
  const [r, g, b] = probeCtx.getImageData(0, 0, 1, 1).data;
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

function paintTokens() {
  document.querySelectorAll("[data-token]").forEach((el) => {
    const name = el.dataset.token;
    const v = cssValue(name);
    if (v) el.textContent = v;
  });
  document.querySelectorAll("[data-live-token]").forEach((el) => {
    const name = el.dataset.liveToken;
    const chip = el.querySelector(".esc-swatch__chip");
    const val = el.querySelector(".esc-swatch__value");
    if (chip) chip.style.background = `var(${name})`;
    if (val && chip) {
      const rgb = getComputedStyle(chip).backgroundColor;
      val.textContent = toHex(rgb);
      val.title = name;
    } else if (val) {
      val.textContent = cssValue(name);
    }
  });
  document.querySelectorAll("[data-hue-readout]").forEach((el) => {
    el.textContent = `hue ${cssValue("--esc-hue") || "325"}`;
  });
}

function buildRamp(el) {
  const steps = Number(el.dataset.hueRamp || 12);
  const chroma = el.dataset.chroma || "0.13";
  el.innerHTML = "";
  for (let i = 0; i < steps; i += 1) {
    const l = 0.96 - (i / (steps - 1)) * 0.78;
    const chip = document.createElement("i");
    chip.style.background = `oklch(${l.toFixed(3)} ${chroma} var(--esc-hue))`;
    chip.title = `L ${l.toFixed(2)}`;
    el.append(chip);
  }
}

function buildWheel(el) {
  const steps = Number(el.dataset.wheel || 24);
  el.innerHTML = "";
  for (let i = 0; i < steps; i += 1) {
    const chip = document.createElement("i");
    chip.style.background = `oklch(0.7 0.14 ${(i * 360) / steps})`;
    el.append(chip);
  }
}

function boot() {
  paintTokens();
  document.querySelectorAll("[data-hue-ramp]").forEach(buildRamp);
  document.querySelectorAll("[data-hue-wheel]").forEach(buildWheel);

  document.addEventListener("esc:hue", () => paintTokens());
  document.addEventListener("esc:theme", () => window.setTimeout(paintTokens, 60));
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    window.setTimeout(paintTokens, 60);
  });

  document.querySelectorAll(".icon-cell").forEach((cell) => {
    cell.addEventListener("click", async () => {
      const id = cell.dataset.iconId;
      if (!id) return;
      await window.Esc?.copy(`<svg class="esc-i"><use href="#${id}"></use></svg>`);
      window.Esc?.toast({ title: "已复制", body: id, kind: "ok", timeout: 1500 });
    });
  });
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();