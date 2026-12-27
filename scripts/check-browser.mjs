#!/usr/bin/env node
/* Zero-dependency Chrome regression checks via the DevTools Protocol. */

import { createServer } from "node:http";
import { readFile, stat, mkdtemp, rm } from "node:fs/promises";
import { spawn } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(join(dirname(fileURLToPath(import.meta.url)), ".."));
const PAGES = [
  ["首页", "/showcase/index.html"],
  ["基础", "/showcase/foundations.html"],
  ["组件", "/showcase/components.html"],
  ["图片尺寸", "/showcase/examples/image-fit.html"],
  ["JSON", "/showcase/examples/json-tool.html"],
  ["色板", "/showcase/examples/palette.html"],
  ["起始模板", "/starter/tool.html"],
];
const MIME = { ".css": "text/css; charset=utf-8", ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".md": "text/markdown; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const errorOf = (value) => value instanceof Error ? value : new Error(String(value));
function expect(condition, message) { if (!condition) throw new Error(message); }
function equal(actual, expected, message) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(message + "\nexpected: " + JSON.stringify(expected) + "\nactual:   " + JSON.stringify(actual));
}

async function startServer() {
  const server = createServer(async (req, res) => {
    try {
      const pathname = decodeURIComponent(new URL(req.url || "/", "http://127.0.0.1").pathname);
      let file = resolve(ROOT, "." + pathname);
      if (file !== ROOT && !file.startsWith(ROOT + sep)) { res.writeHead(403).end("forbidden"); return; }
      let info = await stat(file).catch(() => null);
      if (info?.isDirectory()) { file = join(file, "index.html"); info = await stat(file).catch(() => null); }
      if (!info?.isFile()) { res.writeHead(404).end("not found"); return; }
      res.writeHead(200, { "cache-control": "no-store", "content-type": MIME[extname(file)] || "application/octet-stream" });
      res.end(await readFile(file));
    } catch (error) { res.writeHead(500).end(String(error)); }
  });
  await new Promise((resolve, reject) => { server.once("error", reject); server.listen(0, "127.0.0.1", resolve); });
  return { server, origin: "http://127.0.0.1:" + server.address().port };
}

async function startChrome() {
  const profile = await mkdtemp(join(tmpdir(), "esc-browser-check-"));
  const child = spawn("google-chrome", [
    "--user-data-dir=" + profile, "--headless=new", "--disable-gpu", "--disable-dev-shm-usage",
    "--hide-scrollbars", "--no-first-run", "--no-default-browser-check", "--force-device-scale-factor=1",
    "--force-prefers-reduced-motion", "--remote-allow-origins=*", "--remote-debugging-address=127.0.0.1",
    "--remote-debugging-port=0", "about:blank",
  ], { stdio: ["ignore", "ignore", "pipe"] });
  const wsUrl = await new Promise((resolve, reject) => {
    let stderr = "";
    const timer = setTimeout(() => reject(new Error("Chrome did not expose DevTools\n" + stderr)), 12000);
    const onData = (chunk) => {
      stderr += chunk.toString();
      const marker = "DevTools listening on ";
      const at = stderr.indexOf(marker);
      if (at >= 0) { clearTimeout(timer); child.stderr.off("data", onData); resolve(stderr.slice(at + marker.length).split(String.fromCharCode(10))[0].trim()); }
    };
    child.stderr.on("data", onData);
    child.once("error", (error) => { clearTimeout(timer); reject(error); });
    child.once("exit", (code) => { if (code !== null && code !== 0) { clearTimeout(timer); reject(new Error("Chrome exited before DevTools started (" + code + ")\n" + stderr)); } });
  }).catch(async (error) => { child.kill("SIGKILL"); await rm(profile, { recursive: true, force: true }); throw error; });
  const httpUrl = wsUrl.replace(/^ws:/, "http:").replace(/\/devtools\/browser\/.*$/, "");
  let pageUrl = "";
  for (let attempt = 0; attempt < 50 && !pageUrl; attempt += 1) {
    const response = await fetch(httpUrl + "/json/list");
    const pages = await response.json();
    pageUrl = pages.find((page) => page.type === "page")?.webSocketDebuggerUrl || "";
    if (!pageUrl) await sleep(100);
  }
  if (!pageUrl) { child.kill("SIGKILL"); await rm(profile, { recursive: true, force: true }); throw new Error("Chrome 没有页面 DevTools target"); }
  return { child, profile, wsUrl: pageUrl };
}

class Cdp {
  constructor(url) { this.url = url; this.socket = null; this.nextId = 0; this.pending = new Map(); this.listeners = new Map(); }
  async connect() {
    const socket = new WebSocket(this.url);
    this.socket = socket;
    socket.addEventListener("message", (event) => this.receive(String(event.data)));
    socket.addEventListener("error", () => { const error = new Error("Chrome DevTools WebSocket error"); for (const item of this.pending.values()) item.reject(error); this.pending.clear(); });
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("Timed out opening Chrome DevTools WebSocket")), 5000);
      socket.addEventListener("open", () => { clearTimeout(timer); resolve(); }, { once: true });
      socket.addEventListener("error", (error) => { clearTimeout(timer); reject(error); }, { once: true });
    });
  }
  receive(text) {
    let message; try { message = JSON.parse(text); } catch { return; }
    if (message.id && this.pending.has(message.id)) {
      const item = this.pending.get(message.id); this.pending.delete(message.id);
      if (message.error) item.reject(new Error(message.error.message + " (" + message.error.code + ")")); else item.resolve(message.result || {});
      return;
    }
    for (const listener of this.listeners.get(message.method) || []) listener(message.params || {});
  }
  send(method, params = {}) {
    const id = ++this.nextId;
    return new Promise((resolve, reject) => { this.pending.set(id, { resolve, reject }); this.socket.send(JSON.stringify({ id, method, params })); });
  }
  on(method, listener) {
    const list = this.listeners.get(method) || []; list.push(listener); this.listeners.set(method, list);
    return () => this.listeners.set(method, (this.listeners.get(method) || []).filter((item) => item !== listener));
  }
  waitFor(method, timeout = 10000) {
    return new Promise((resolve, reject) => {
      let off = () => {};
      const timer = setTimeout(() => { off(); reject(new Error("Timed out waiting for " + method)); }, timeout);
      off = this.on(method, (params) => { clearTimeout(timer); off(); resolve(params); });
    });
  }
  async evaluate(expression) {
    const response = await this.send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true, userGesture: true });
    if (response.exceptionDetails) throw new Error(response.exceptionDetails.exception?.description || response.exceptionDetails.text || "Runtime.evaluate failed");
    return response.result?.value;
  }
  close() { try { this.socket?.close(); } catch {} }
}

const passed = [];
const failed = [];
async function check(label, fn) {
  try { await fn(); passed.push(label); console.log("  ✓ " + label); }
  catch (error) { const message = errorOf(error).message; failed.push({ label, message }); console.error("  ✗ " + label + "\n    " + message.replaceAll("\n", "\n    ")); }
}

async function main() {
  const { server, origin } = await startServer();
  let chrome = null;
  let cdp = null;
  const networkErrors = [];
  try {
    chrome = await startChrome();
    cdp = new Cdp(chrome.wsUrl);
    await cdp.connect();
    cdp.on("Network.requestWillBeSent", ({ requestId, request }) => { if (!request.url.endsWith("/favicon.ico")) requestUrls.set(requestId, request.url); });
    cdp.on("Network.responseReceived", ({ response }) => { if (response.status >= 400 && !response.url.endsWith("/favicon.ico")) networkErrors.push(response.status + " " + response.url); });
    cdp.on("Network.loadingFailed", ({ errorText, requestId }) => { const url = requestUrls.get(requestId) || ""; if (!url.endsWith("/favicon.ico")) networkErrors.push("failed " + errorText + " " + url); });
    await cdp.send("Page.enable"); await cdp.send("Runtime.enable"); await cdp.send("Network.enable");
    const evaluate = (expression) => cdp.evaluate(expression);
    async function navigate(path, width = 1280, height = 1000) {
      await cdp.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
      networkErrors.length = 0; requestUrls.clear();
      const loaded = cdp.waitFor("Page.loadEventFired", 12000);
      const result = await cdp.send("Page.navigate", { url: origin + path });
      expect(!result.errorText, "导航失败：" + (result.errorText || "未知错误")); await loaded;
      await evaluate(`(async () => { if (document.fonts?.ready) await document.fonts.ready; return document.readyState; })()`);
      await sleep(40);
    }
    const requestUrls = new Map();
    for (const [label, path] of PAGES) {
      await check(label + " 资源加载与 375px 无横向溢出", async () => {
        await navigate(path + "?theme=dark&hue=180", 375, 900);
        const state = await evaluate(`({ ready: document.readyState, width: innerWidth, scrollWidth: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth), stylesheets: document.querySelectorAll("link[rel=stylesheet]").length, scripts: document.querySelectorAll("script[src]").length })`);
        expect(state.ready === "complete", label + " 文档未完成加载"); expect(state.width === 375, label + " 视口宽度异常：" + state.width);
        expect(state.scrollWidth <= state.width, label + " 横向溢出：" + state.scrollWidth + "px > " + state.width + "px");
        expect(state.stylesheets > 0 && state.scripts > 0, label + " 缺少 CSS 或脚本资源链接");
        expect(networkErrors.length === 0, label + " 资源错误：" + networkErrors.join("；"));
      });
      await check(label + " 图标按钮均有无障碍名称", async () => {
        await navigate(path + "?theme=light&hue=0");
        const unlabeled = await evaluate(`Array.from(document.querySelectorAll("button.esc-btn--icon, button.esc-iconbtn")).filter((el) => !el.getAttribute("aria-label")).map((el) => el.outerHTML.slice(0, 160))`);
        expect(unlabeled.length === 0, "发现 " + unlabeled.length + " 个无 aria-label 的图标按钮：" + unlabeled.join(" | "));
      });
    }

    await check("普通版与压缩版 CSS 关键计算样式一致", async () => {
      await navigate("/showcase/index.html?theme=dark&hue=180");
      const snapshot = () => `(() => { const selectors = [".esc-navbar", ".esc-btn--primary", ".esc-card", ".esc-slider input", ".esc-page-head__title"]; const props = ["display", "color", "backgroundColor", "borderRadius", "paddingInlineStart", "paddingInlineEnd", "transitionDuration"]; return selectors.map((selector) => { const el = document.querySelector(selector); if (!el) return [selector, null]; const style = getComputedStyle(el); return [selector, Object.fromEntries(props.map((prop) => [prop, style[prop]]))]; }); })()`;
      const normal = await evaluate(snapshot()); expect(normal.filter((item) => item[1]).length >= 4, "普通版没有足够的样式探针");
      await evaluate(`(async () => { const link = Array.from(document.querySelectorAll("link[rel=stylesheet]")).find((el) => el.href.endsWith("/dist/esc.css")); if (!link) throw new Error("没有找到 dist/esc.css"); await new Promise((resolve, reject) => { const timer = setTimeout(() => reject(new Error("压缩 CSS 加载超时")), 5000); link.addEventListener("load", () => { clearTimeout(timer); resolve(); }, { once: true }); link.addEventListener("error", () => { clearTimeout(timer); reject(new Error("压缩 CSS 加载失败")); }, { once: true }); link.href = new URL("/dist/esc.min.css", location.origin).href; }); })()`);
      equal(await evaluate(snapshot()), normal, "普通版与压缩版关键计算样式不一致");
    });

    await check("图片选择触发 esc:files 并读取 1280×800", async () => {
      await navigate("/showcase/examples/image-fit.html?theme=dark&hue=180");
      const result = await evaluate(`(async () => { const canvas = document.createElement("canvas"); canvas.width = 1280; canvas.height = 800; const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png")); if (!blob) throw new Error("无法生成测试图片"); const input = document.querySelector("#drop input[type=file]"); const data = new DataTransfer(); data.items.add(new File([blob], "browser-regression.png", { type: "image/png" })); input.files = data.files; input.dispatchEvent(new Event("change", { bubbles: true })); await new Promise((resolve, reject) => { const started = performance.now(); const poll = () => { if (document.querySelector("#w")?.value === "1280" && document.querySelector("#h")?.value === "800") resolve(); else if (performance.now() - started > 5000) reject(new Error("图片尺寸没有更新")); else setTimeout(poll, 25); }; poll(); }); return { name: document.querySelector("[data-esc-drop-name]").textContent, w: document.querySelector("#w").value, h: document.querySelector("#h").value }; })()`);
      expect(result.w === "1280" && result.h === "800", "读取到的尺寸错误：" + JSON.stringify(result)); expect(result.name.includes("browser-regression.png"), "文件名没有更新：" + result.name);
    });

    await check("JSON 保留长整数、指数、-0、排序和错误提示", async () => {
      await navigate("/showcase/examples/json-tool.html?theme=dark&hue=180");
      const raw = "{\"z\":9007199254740993,\"a\":1e+400,\"neg\":-0,\"nested\":{\"b\":2}}";
      const result = await evaluate(`(() => { const input = document.querySelector("#in"); const raw = ${JSON.stringify(raw)}; input.value = raw; document.querySelector("#sort").checked = true; document.querySelector("#run").click(); const formatted = document.querySelector("#out").textContent; for (let i = 0; i < 22; i++) document.querySelector("#run").click(); input.value = "{broken:}"; document.querySelector("#run").click(); return { formatted, logs: document.querySelector("#log").children.length, errorVisible: !document.querySelector("#err").hidden, errorText: document.querySelector("#err-msg").textContent, status: document.querySelector("#status-text").textContent }; })()`);
      expect(result.formatted.includes("9007199254740993"), "长整数被改写"); expect(result.formatted.includes("1e+400"), "指数词元被改写"); expect(result.formatted.includes("-0"), "-0 词元被改写");
      expect(result.formatted.indexOf("\"a\"") < result.formatted.indexOf("\"nested\""), "排序没有生效"); expect(result.logs === 20, "日志数量不是最近 20 条：" + result.logs);
      expect(result.errorVisible && result.errorText.length > 0 && result.status === "JSON 解析失败", "错误提示没有正确显示");
    });

    await check("标签页键盘、对话框关闭、通知 Enter/Space", async () => {
      await navigate("/showcase/components.html?theme=dark&hue=180", 1280, 1100);
      const result = await evaluate(`(() => { const tab = document.querySelector("#tab-output"); tab.focus(); tab.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true })); const tabAfterArrow = document.querySelector("[role=tab][aria-selected=true]")?.id; const dialog = document.querySelector("#dlg-demo"); Array.from(document.querySelectorAll("[data-esc-dialog-open]")).find((el) => el.dataset.escDialogOpen === "#dlg-demo").click(); const opened = dialog.open; dialog.querySelector("[data-esc-dialog-close]").click(); const closed = !dialog.open; const item = document.querySelector(".esc-notify__item"); item.focus(); item.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true })); const enterRead = !item.classList.contains("is-unread"); const added = window.Esc.notify({ title: "键盘回归通知", body: "Space 测试" }); added.focus(); added.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true })); const spaceRead = !added.classList.contains("is-unread"); return { tabAfterArrow, opened, closed, enterRead, spaceRead }; })()`);
      equal(result, { tabAfterArrow: "tab-log", opened: true, closed: true, enterRead: true, spaceRead: true }, "组件键盘交互回归失败");
    });

    await check("复制成功与失败路径", async () => {
      await navigate("/showcase/components.html?theme=dark&hue=180", 1280, 1100);
      const success = await evaluate(`(async () => { const button = Array.from(document.querySelectorAll("[data-esc-copy]")).find((el) => el.dataset.escCopy === "#code-demo"); Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: () => Promise.resolve() } }); button.click(); await new Promise((resolve) => setTimeout(resolve, 30)); return button.classList.contains("is-done"); })()`);
      expect(success === true, "复制成功后入口没有进入完成态");
      const failure = await evaluate(`(async () => { const button = Array.from(document.querySelectorAll("[data-esc-copy]")).find((el) => el.dataset.escCopy === "#code-demo"); Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: () => Promise.reject(new Error("denied")) } }); document.execCommand = () => false; document.querySelectorAll(".esc-toast").forEach((el) => el.remove()); button.click(); await new Promise((resolve) => setTimeout(resolve, 30)); const toast = document.querySelector(".esc-toast--danger"); return { present: Boolean(toast), title: toast?.querySelector(".esc-toast__title")?.textContent || "" }; })()`);
      expect(failure.present && failure.title === "复制失败", "复制失败没有 danger toast：" + JSON.stringify(failure));
    });

    await check("motion=none、360° 色相和窄屏通知边界", async () => {
      await navigate("/showcase/components.html?theme=dark&hue=180&motion=none", 375, 900);
      const result = await evaluate(`(() => { const probe = document.createElement("span"); probe.className = "esc-dot esc-dot--pulse"; document.body.append(probe); const speed = getComputedStyle(document.documentElement).getPropertyValue("--esc-speed").trim(); const duration = getComputedStyle(probe).animationDuration; window.Esc.setHue(360, { persist: false }); document.querySelector(".esc-notify [data-esc-pop-trigger]").click(); const panel = document.querySelector(".esc-notify .esc-pop__panel").getBoundingClientRect(); return { speed, duration, hue: window.Esc.getHue(), left: panel.left, right: panel.right, width: innerWidth }; })()`);
      expect(result.speed === "0" && Number.parseFloat(result.duration) <= 0.001, "motion=none 未停止动画：" + JSON.stringify(result)); expect(result.hue === 360, "360° 色相被取模：" + result.hue);
      expect(result.left >= 16 && result.right <= result.width - 16, "通知面板越过窄屏边界：" + JSON.stringify(result));
    });
  } finally {
    cdp?.close(); chrome?.child.kill("SIGKILL"); if (chrome) await rm(chrome.profile, { recursive: true, force: true }).catch(() => {}); await new Promise((resolve) => server.close(resolve));
  }
}

try { await main(); } catch (error) { failed.push({ label: "浏览器测试启动", message: errorOf(error).message }); console.error("\n✗ 浏览器测试启动失败\n  " + errorOf(error).message); }
console.log("\nEsc UI · browser regression: " + passed.length + " passed, " + failed.length + " failed");
if (failed.length) process.exitCode = 1;
