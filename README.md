# Esc UI

> 一套为「小工具」准备的设计语言，和一个可以直接复制的样式模板。
> 整套界面的颜色只由一个变量决定：`--esc-hue`。

视觉气质承接自 [Fuwari](https://github.com/saicaca/fuwari)（一个 Astro 博客主题）：暗色调、克制的紫粉、
圆角卡片、虚线分隔、随色相漂移的中性色。但它不是那个主题的复制品——它把「文章站的美学」
重新组织成「工具的操作系统」：更强的层次、更密的控件、数字优先的排版、明确的交互状态。

---

## 它是什么

| 维度 | 内容 |
|---|---|
| 形态 | 纯 CSS：`esc.css` 142 kB（gzip 23 kB）· `esc.min.css` 101 kB（gzip 16 kB）+ 19 kB 可选行为脚本 |
| 依赖 | 无。没有 Tailwind、没有构建步骤、没有 CDN |
| 主题 | 浅色 / 深色 / 跟随系统，`color-scheme` + `light-dark()` 实现 |
| 调色 | 单一 `--esc-hue`（0–360）推导全部色板；`--esc-chroma` 调彩度（0 = 灰阶） |
| 密度 | `data-density`：`comfortable` / `compact` / `roomy`，只改 3 个高度与 3 个间距 |
| 字体 | 自托管 Roboto + JetBrains Mono（OFL 1.1），中文回落系统字体 |
| 组件 | 13 组：按钮、字段、滑块、选择控件、卡片、列表、表格、导航、浮层、反馈、数据展示… + 64 枚图标 |
| 尺寸 | 壳层几何由 token 固定：顶栏 3.25rem / 状态栏 2.25rem / 参数列 21rem / 结果区 `clamp()`，见 [docs/sizing.md](docs/sizing.md) |
| 无障碍 | 任意色相下正文对比度 ≥ 4.5:1（`npm run check` 全绿），焦点可见、键盘可达、尊重 `prefers-reduced-motion` |

## 快速开始

把 `dist/` 复制进新项目，然后：

```html
<head>
  <!-- 1. 在任何样式之前：恢复主题/色相/密度，避免闪白 -->
  <script src="dist/boot.js"></script>
  <!-- 2. 设计系统本体 -->
  <link rel="stylesheet" href="dist/esc.css">
</head>
<body>
  ...
  <!-- 3. 图标 sprite（内联注入，file:// 也能用） -->
  <script src="dist/icons.js"></script>
  <!-- 4. 可选：主题切换、浮层、滑块、toast 等行为 -->
  <script type="module" src="dist/esc.js"></script>
</body>
```

想更小就用 `esc.min.css`。注意 **`dist/fonts/` 必须和 `esc.css` 一起移动**——字体路径是相对
样式表的（`./fonts/…`），只拷一个 CSS 文件会掉回系统字体。

起手页面直接抄 [`starter/tool.html`](starter/tool.html)——带注释、能跑，
已经把「左参数 / 右结果 / 状态栏 / 色相开关」摆好。

## 目录

```
src/css/         分层源样式（按 @layer 顺序编号）
src/js/          esc.js（行为）+ boot.js（首帧前恢复设置）
src/icons/       64 个 24px 描边图标的 SVG sprite
src/fonts/       自托管 woff2 + 许可证
dist/            ← 构建产物，复制这个目录就能用
showcase/        文档站（总览 / 基础 / 组件 / 三个示例工具）
starter/         起始模板（复制到新项目）
docs/            规范文档（基础 / 组件 / 配方）+ 截图
docs/sizing.md   页面尺寸约定（壳层几何、四条硬规则、自检）
docs/content.md  文案与数字约定（单位、状态、按钮层级、图标语义）
docs/notifications.md  通知约定（通道选择、toast 时长与去重、通知中心）
docs/commits.md  分支命名、签名提交、提交后检查与 PR 合并
scripts/         build / serve / shot / check-contrast
CONTRIBUTING.md  提交信息规范（Conventional Commits）
```

## 截图

| 总览 | 组件库 |
|:---:|:---:|
| ![总览](docs/screenshots/01-overview.png) | ![组件库](docs/screenshots/02-components.png) |

| 起始模板 | 示例：色板生成 |
|:---:|:---:|
| ![起始模板](docs/screenshots/03-starter.png) | ![色板生成](docs/screenshots/04-example-palette.png) |

## 设计原则

1. **单一色相**：不做多品牌色。中性面保留 0.004–0.02 的微量色相，强调色就是色相本身。
2. **用层次，不用边框**：`bg → surface → well → float` 四层色调承担层级；实线边只留给结构，
   其余用虚线（这是本系统最易识别的记号）。
3. **数字先行**：工具的本质是输入→输出。凡是用户要读、要比、要复制的值，一律等宽 + `tabular-nums`，
   标签在上、值在右。
4. **克制的动效**：只有 hover / 按下 / 入场三种，时长 110–320 ms，尊重 `prefers-reduced-motion`。

## 色相模型

```css
:root { --esc-hue: 325; }   /* 只改这一个 */
```

- 明度（L）与彩度（C）是**常数**，只有色相（H）变化 → 任意 hue 下对比度都稳定。
- 浅色强调色 `--esc-accent` 取 L .54（不是更亮的 .58）：绿色色相下白字压 L .58 只有 3.96:1，
  压到 .54 才有 4.66:1。hover / active 继续**加深**（.49 / .45）而不是变浅，悬停时也不掉线。
- 「面」与「字」是两个 token：`--esc-accent`（实心色块）与 `--esc-accent-fg`（文字，L .47 / .81）。
- 状态色（成功 152° / 警告 78° / 危险 27° / 信息 250°）**固定色相**，不因用户调色相而改变含义。
- 分类色板 `--esc-c1…c6` 在同一色轮上每隔 62° 取样，调色相时整张图表一起搬家。
- 明暗两套由一句 `light-dark(浅, 深)` 声明，切换主题只改 `color-scheme`。

运行 `npm run check` 可验证 0–360° 每个色相下的对比度下限。

## 组件与行为

全部组件见文档站 `showcase/components.html`，API 速查见 [docs/components.md](docs/components.md)。
行为通过 `data-esc-*` 声明式挂载，不写 JS 也能跑：

```html
<button class="esc-btn esc-btn--primary" data-esc-dialog-open="#confirm">删除</button>
<input type="range" data-esc-hue-input>
<button data-esc-copy="#out">复制</button>
<span data-tip="悬停即现"></span>
```

`window.Esc` 暴露 `setHue / setTheme / toast / copy / openDialog …`。

## 覆盖与扩展

所有样式都在 `@layer esc.*` 里，**你写在 layer 之外的 CSS 永远赢**，不需要 `!important`：

```css
/* 组件只读自己的局部变量，所以换皮不用碰选择器 */
.esc-btn--primary {
  --_bg: var(--esc-ok);
  --_bg-h: color-mix(in oklch, var(--esc-ok), black 8%);   /* hover 与 active 是独立变量，别只改底色 */
  --_bg-a: color-mix(in oklch, var(--esc-ok), black 14%);
}
```

需要新组件时，按下面的形状写，并放进 `@layer esc.components`：

```css
@layer esc.components {
  .esc-thing { background: var(--esc-surface); border-radius: var(--esc-r-md); }
}
```

## 开发

```bash
npm run build      # 生成 dist/（esc.css / esc.min.css / esc.js / boot.js / icons.js / fonts）
npm run check      # 校验所有色相下的对比度
npm run serve      # http://localhost:4173/showcase/
npm run shot -- <url> <out.png> [w] [h]
```

提交前请阅读[提交与 PR 合并规范](docs/commits.md)和[提交信息规范](CONTRIBUTING.md)。
每次提交都要签名并验签，PR 只用 **Create a merge commit**。改了 `src/` 记得一起提交重新生成的 `dist/`。

## 无障碍

- 焦点永远可见（2px 色相环 + offset）；滑块刻意不用整框焦点环，改用拇指光晕，拖动时不会糊住彩虹轨道。
- 组件状态不靠颜色单独表达（图标 / 文字 / 图案同时出现）。
- 标签页支持 ← → Home End，对话框用原生 `<dialog>`，Esc 可关。
- 触屏最小命中 44px（`--esc-h-lg`）。

## 许可

代码 MIT。字体 Roboto、JetBrains Mono 均为 SIL OFL 1.1（见 `src/fonts/LICENSE-Roboto.txt`
与 `src/fonts/LICENSE-JetBrainsMono.txt`）。

视觉与色相模型的灵感来自 [`saicaca/fuwari`](https://github.com/saicaca/fuwari)（MIT）：
色相驱动的调色方式与卡片气质。Esc UI 的 token 体系、组件库、文档与示例均为本项目自建。
