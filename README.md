# Esc UI

> 一套为「小工具」准备的设计语言，和一个可以直接复制的样式模板。
> 整套界面的颜色只由一个变量决定：`--esc-hue`。

Esc UI 的气质来自两个已有站点（`overdose.chat`、`esc.2snap.site`）：暗色调、克制的紫粉、
圆角卡片、虚线分隔、随色相漂移的中性色。但它不是那两个站点的复制品——它把「文章站的美学」
重新组织成「工具的操作系统」：更强的层次、更密的控件、数字优先的排版、明确的交互状态。

---

## 它是什么

| | |
|---|---|
| 形态 | 纯 CSS（约 140 kB / gzip 22 kB）+ 一个 19 kB 的可选行为脚本 |
| 依赖 | 无。没有 Tailwind、没有构建步骤、没有 CDN |
| 主题 | 浅色 / 深色 / 跟随系统，`color-scheme` + `light-dark()` 实现 |
| 调色 | 单一 `--esc-hue`（0–360），全部色板由它推导 |
| 字体 | 自托管 Roboto + JetBrains Mono（OFL 1.1） |
| 组件 | 按钮、字段、滑块、选择控件、卡片、列表、表格、导航、浮层、反馈、数据展示 |
| 无障碍 | 任意色相下正文对比度 ≥ 4.5:1，焦点环、键盘导航、`prefers-reduced-motion` 全支持 |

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
docs/            规范文档：基础、组件、配方
scripts/         build / serve / shot / check-contrast
```

## 截图

| 总览 | 组件库 |
|---|---|
| ![总览](docs/screenshots/01-overview.png) | ![组件库](docs/screenshots/02-components.png) |
| **起始模板** | **示例：色板生成** |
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
- 「面」与「字」是两个 token：`--esc-accent` 用于实心色块，`--esc-accent-fg` 用于文字（更暗，保证 4.5:1）。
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
.esc-btn--primary { --_bg: var(--esc-ok); }   /* 换个底色就行 */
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

提交信息遵循 [CONTRIBUTING.md](CONTRIBUTING.md) 里的 Conventional Commits 约定
（`feat` / `fix` / `docs` / `chore` / `test` …），改了 `src/` 记得一起提交重新生成的 `dist/`。

## 无障碍

- 焦点永远可见（2px 色相环 + offset），不随鼠标点击消失。
- 组件状态不靠颜色单独表达（图标 / 文字 / 图案同时出现）。
- 标签页支持 ← → Home End，对话框用原生 `<dialog>`，Esc 可关。
- 触屏最小命中 44px（`--esc-h-lg`）。

## 许可

代码 MIT。字体 Roboto、JetBrains Mono 均为 SIL OFL 1.1（见 `src/fonts/*.txt`）。

设计语言参考了 Fuwari 风格站点（[`saicaca/fuwari`](https://github.com/saicaca/fuwari)，MIT）的
色相驱动思路与卡片气质；Esc UI 的 token 体系、组件库、文档与示例均为本项目自建。