# 基础规范

所有值都以 CSS 自定义属性暴露。**改 token = 改整套系统**，不要在组件里写死数值。

## 1. 色相模型

```css
:root {
  --esc-hue: 325;     /* 0–360，唯一的调色旋钮 */
  --esc-chroma: 1;    /* 彩度倍率：0 = 灰阶，1 = 默认，1.6 = 浓烈 */
}
```

规则：

1. 中性面（bg / surface / well / line / fg）保留 `0.004–0.02 × chroma` 的色相，所以灰也带一点性格。
2. 强调色链固定 **L / C**，只让 H 变。浅色 `oklch(0.54 0.15 hue)`，hover `.49`、active `.45`；
   深色 `oklch(0.76 0.13 hue)`，hover `.80`、active `.71`。**浅色 hover 是加深而不是变浅**。
3. 「面」与「字」分开：`--esc-accent`（色块）与 `--esc-accent-fg`（文字，L .47 / .81）——
   因为同一个 L 值当色块好看、当文字就未必达标。浅色强调色停在 .54，是「绿色色相下白字仍 ≥ 4.5:1」的上限。
4. 明暗两套写在一条 `light-dark(浅, 深)` 里，切换主题只改 `color-scheme`：
   `:root` 是 `light dark`（跟随系统），`[data-theme="light|dark"]` 固定。
5. 状态色固定色相（见下），保证「红=危险」不因主题色而漂移。

### 语义 token

| token | 用途 |
|---|---|
| `--esc-bg` | 页面底色 |
| `--esc-surface` | 卡片 |
| `--esc-surface-2` | 次级填充（hover、中性按钮、标签） |
| `--esc-well` | 内凹层（输入框、代码、滚动区） |
| `--esc-float` | 浮层（弹层、对话框、toast） |
| `--esc-veil` | 遮罩 |
| `--esc-line` | 结构细线 / 输入框描边 |
| `--esc-line-strong` | 虚线分隔、需要更明显时 |
| `--esc-fg` | 主文字（标题、关键值） |
| `--esc-fg-2` | 次文字（正文、说明） |
| `--esc-fg-3` | 弱文字（占位、单位、禁用） |
| `--esc-accent` | 强调实心（主按钮、滑块填充、进度） |
| `--esc-accent-hover` / `--esc-accent-active` | 强调态 |
| `--esc-accent-fg` | 强调色**文字**（链接、图标） |
| `--esc-on-accent` | 强调实心底上的文字 |
| `--esc-accent-soft` / `--esc-accent-soft-hover` / `--esc-accent-soft-fg` | 强调浅底族 |
| `--esc-accent-line` | 强调色低透明（边框、引导线） |
| `--esc-ring` | 焦点环 |
| `--esc-select` | `::selection` |
| `--esc-inv-bg` / `--esc-inv-fg` | 反色底（tooltip） |

### 状态色（固定色相）

| 语义 | 色相 | token |
|---|---|---|
| 成功 | 152° | `--esc-ok` `--esc-ok-soft` `--esc-ok-fg` |
| 警告 | 78° | `--esc-warn` `--esc-warn-soft` `--esc-warn-fg` |
| 危险 | 27° | `--esc-danger` `--esc-danger-soft` `--esc-danger-fg` |
| 信息 | 250° | `--esc-info` `--esc-info-soft` `--esc-info-fg` |

### 分类色板

`--esc-c1 … --esc-c6`：同一色轮上每隔 62° 取样（c1 就是主色相）。用于图表、分组、标签。

### 阴影

`--esc-shadow-1`（卡片）/ `--esc-shadow-2`（hover 上浮）/ `--esc-shadow-3`（浮层）。
阴影颜色也由色相着色：`--esc-sh-a` / `--esc-sh-b`。**只有浮层用 shadow-3**。

### 纹理

只有两种纹理，各有一个职责，**不能叠在同一个区域**：

| 纹理 | class | 用在哪 |
|---|---|---|
| 点阵 | `.esc-texture--dots`（`.esc-stage--dots` 内置） | **空画布**：内容即将出现在这里 |
| 斜纹 | `.esc-texture--hatch`（`.esc-empty` 内置） | **空态卡**：需要一句话和一个动作 |
| 网格 | `.esc-texture--grid` | 对齐参考 / 标尺，少用 |

| token | 值 | 说明 |
|---|---|---|
| `--esc-texture-gap` | 16px | 点阵间距、网格格距 |
| `--esc-texture-dot` | 1px | 点的半径 |
| `--esc-texture-line` | 1px | 网格线宽、斜纹线宽 |
| `--esc-hatch-gap` | 8px | 斜纹周期 |
| `--esc-texture-ink` | `fg 10%` | 纹理浓度（明暗自动跟随） |

规则：

1. 纹理只表示「**这里还没有内容**」，内容出现后必须消失（`.esc-stage--plain`，或让 canvas / img 铺满）。
2. **空画布 ≠ 空态卡**：点阵是「会来东西」，斜纹是「需要你操作」。
3. 不要自己写 `background-size: 18px`、`repeating-linear-gradient(… 7px 8px)` 这类数值 —— 间距走 token。

## 2. 字体

| token | 值 |
|---|---|
| `--esc-font-sans` | Roboto, PingFang SC, Noto Sans CJK, Microsoft YaHei, sans-serif |
| `--esc-font-mono` | JetBrains Mono, ui-monospace, … |
| `--esc-fs-2xs` | 0.75rem / 12px（徽章、微标签） |
| `--esc-fs-xs` | 0.8125rem / 13px（说明、表头） |
| `--esc-fs-sm` | 0.875rem / 14px（控件、密集正文） |
| `--esc-fs-md` | 0.9375rem / 15px（正文默认） |
| `--esc-fs-lg` | 1.0625rem / 17px（导语） |
| `--esc-fs-xl` | 1.25rem / 20px（h3、读数） |
| `--esc-fs-2xl` | 1.5rem / 24px（h2） |
| `--esc-fs-3xl` | 1.875rem / 30px（h1） |
| `--esc-fs-4xl` | 2.25rem / 36px（display） |
| `--esc-fw-normal/medium/bold` | 400 / 500 / 700 |
| `--esc-lh-tight/snug/lh/loose` | 1.2 / 1.35 / 1.5 / 1.75 |
| `--esc-ls-tight` / `--esc-ls-caps` | -0.011em / 0.06em |

数字：`.esc-mono`（等宽）+ `tabular-nums`。表格与 `.esc-readout__value` 默认已开启。

## 3. 间距与形状

| token | 值 |
|---|---|
| `--esc-sp-1 … --esc-sp-10` | 4 / 8 / 12 / 16 / 20 / 24 / 32 / 40 / 48 / 64 px |
| `--esc-h-sm / md / lg` | 28 / 36 / 44 px 控件高度 |
| `--esc-r-xs / sm / md / lg / xl / pill` | 6 / 8 / 12 / 16 / 20 / 999 px |
| `--esc-accent-bar` | 3px（标题与选中项色条） |
| `--esc-hair` / `--esc-hair-strong` | 1px / 1.5px |
| `--esc-page-max` / `--esc-page-pad` | 72rem / clamp(1rem,3vw,2rem) |
| `--esc-measure` | 42rem（长文阅读宽度） |

规则：控件圆角 `--esc-r-md`，卡片 `--esc-r-lg`；嵌套时取外层半径 − 内边距。

## 4. 动效

| token | 值 | 用在 |
|---|---|---|
| `--esc-t-fast` | 110ms | hover 底色、颜色 |
| `--esc-t` | 190ms | 常规过渡 |
| `--esc-t-slow` | 320ms | 进度、面板入场 |
| `--esc-ease` | `cubic-bezier(.22,.68,.3,1)` | 默认 |
| `--esc-ease-out` | `cubic-bezier(.16,1,.3,1)` | 入场 |
| `--esc-ease-spring` | `cubic-bezier(.34,1.32,.64,1)` | 拇指、开关、位移 |
| `--esc-press` | 0.97 | 按下缩放 |
| `--esc-speed` | 1（reduced-motion 时为 0） | **所有时长都要乘它** |

写法：`transition: background-color calc(var(--esc-t-fast) * var(--esc-speed)) var(--esc-ease);`

只有三种动作：hover（底色/展开）、press（scale 0.97）、enter（`esc-rise` 上浮 0.6rem）。

## 5. 密度

```html
<html data-density="compact">   <!-- comfortable（默认）/ compact / roomy -->
```

只改 `--esc-h-sm/md/lg`、`--esc-sp-4/5/6`、`--esc-fs-md`。组件无需任何改动。

## 6. 图标的写法

```html
<svg class="esc-i"><use href="#i-plus"></use></svg>
```

- `dist/icons.js` 把 sprite 注入 body 顶部，`<use>` 走同文档引用，`file://` 也能用。
- 尺寸 `esc-i--sm`（0.95em）/ 默认（1.15em）/ `--lg` / `--xl`。
- 描边用 `currentColor`，所以图标永远跟随文字颜色，不需要额外样式。

## 7. 对比度

`npm run check` 会在 0–360° 每 15° 计算一次下列组合，取最小值并对照 WCAG AA：

| 组合 | 目标 |
|---|---|
| `fg` / `surface`、`fg` / `bg`、`fg` / `float` | 4.5 |
| `fg-2` / `surface`、`fg-2` / `bg`、`fg-2` / `float` | 4.5 |
| `fg-3` / `surface`、`fg-3` / `bg` | 3.0（次级信息） |
| `accent-fg` / `bg`、`accent-fg` / `surface` | 4.5 |
| `on-accent` / `accent`、`/accent-hover`、`/accent-active` | 4.5 |
| `accent-soft-fg` / `accent-soft`、`/accent-soft-hover` | 4.5 |
| `ok-fg` / `ok-soft`、`warn-fg` / `warn-soft`、`danger-fg` / `danger-soft`、`info-fg` / `info-soft` | 4.5 |
| `inv-fg` / `inv-bg` | 4.5 |

实测最坏情况（24 个色相 × 明暗两套）：`on-accent / accent` 在浅色下 4.67:1、`fg-3 / bg` 3.55:1，
其余普遍在 5:1 以上。

因为 L/C 是常数，色相换到哪一档都不会掉线——这是这套系统最关键的一条约束。
