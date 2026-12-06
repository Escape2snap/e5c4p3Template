# 配方（Patterns）

这些是「把组件拼成工具」的固定套路。新工具先照抄，再局部调整。

## 1. 工具页骨架

```html
<body class="esc-app">
  <header class="esc-navbar">
    <div class="esc-navbar__inner">
      <a class="esc-nav__brand" href="/"><span class="esc-nav__logo">…</span>工具名</a>
      <div class="esc-navbar__actions">…色相 / 亮暗…</div>
    </div>
  </header>
  <main class="esc-app__main">
    <div class="esc-stack">                          <!-- 默认 16px 节奏，不要写 inline gap -->
      <header class="esc-page-head">…eyebrow / 标题 / lede / aside…</header>
      <div class="esc-split">                        <!-- 参数列默认 21rem，见 sizing.md -->
        <aside class="esc-stack">…参数卡…</aside>
        <section class="esc-pane esc-pane--fill">…结果…</section>
      </div>
    </div>
  </main>
  <footer class="esc-statusbar">…状态…</footer>
</body>
```

三个约定：**参数永远在左**、**结果永远在右且可复制**、**状态栏永远在底部**。
窄屏（<64rem）`.esc-split` 自动变上下。

顶栏只放三样东西：**品牌、导航、全局动作**（色相 / 亮暗）。技术栈徽章、构建时间、备案号
都不该进顶栏或状态栏 —— 那是 `.esc-footer` 的位置。

### 页脚（三层，顺序固定）

```html
<footer class="esc-footer">
  <div class="esc-footer__inner">
    <span class="esc-footer__meta">站点 / 作者<span class="esc-footer__sep">·</span><span class="esc-mono">build 2026-12-06</span></span>
    <nav class="esc-footer__links">RSS · Sitemap · GitHub（都用 .esc-footer__link）</nav>
  </div>
  <div class="esc-footer__legal">备案号 / 许可</div>
</footer>
```

1. **meta**：站点名、作者、构建日期（`esc-mono`）、版本；
2. **links**：RSS / Sitemap / GitHub / 返回顶部 —— 最多 4 条，全部 `esc-footer__link`（虚线下划线，hover 转强调色）；
3. **legal**：ICP 备案、许可证、版权声明，单独一行居中，最弱的一层。

页脚是**结构边界**，所以上边用实线 hairline；状态栏只放运行状态（就绪 / 格式 / 耗时 / 字节数），
构建信息、技术栈、备案号不要塞进状态栏。

## 2. 参数卡

```html
<section class="esc-card">
  <div class="esc-card__head"><div class="esc-card__title">参数</div></div>
  <div class="esc-card__body">
    <div class="esc-field">…</div>
    <div class="esc-slider">…</div>
    <label class="esc-switch">…</label>
  </div>
  <div class="esc-card__foot">
    <button class="esc-btn esc-btn--ghost" data-esc-dismiss>重置</button>
    <button class="esc-btn esc-btn--primary">运行</button>
  </div>
</section>
```

- 一个卡片最多 5–6 个控件；再多就拆成「基础 / 高级」两张。
- 底部右侧只放一个 primary。

## 3. 结果区

顺序固定：**大读数 → 次级指标 → 明细**。

```html
<div class="esc-readout esc-readout--lg esc-readout--accent">
  <span class="esc-readout__label">输出尺寸</span>
  <span class="esc-readout__value">1920 × 1080</span>
</div>
<div class="esc-grid esc-grid--3">
  <div class="esc-stat"><span class="esc-stat__label">像素</span><span class="esc-stat__value">2.07<span class="esc-stat__unit">MP</span></span></div>
  …
</div>
```

结果永远可复制：`.esc-pane__head` 放 `.esc-copy[data-esc-copy="#out"]`。

## 4. 空 / 错 / 加载

| 状态 | 用什么 |
|---|---|
| 空 | `.esc-empty`（图标 + 一句话 + 一个动作） |
| 空画布 | `.esc-stage--dots`（点阵）；内容来了换成 `.esc-stage--plain` |
| 错 | `.esc-alert--danger` + 具体行号/字段；表单错误用 `.esc-field.is-invalid` |
| 忙 | 按钮 `.is-busy`、`.esc-spinner`、`.esc-progress--indeterminate`、`.esc-skeleton` |
| 成 | `Esc.toast({kind:"ok"})` + 状态栏 `.esc-dot--ok` |

错误信息写**可执行的下一步**：「第 12 行缺少逗号」，而不是「解析失败」。

## 5. 色相 & 亮暗（每个工具都要有）

```html
<div class="esc-pop" data-esc-pop>
  <button class="esc-btn esc-btn--ghost esc-btn--icon" data-esc-pop-trigger aria-expanded="false"
          aria-controls="hue-pop" data-tip="主题色">
    <svg class="esc-i"><use href="#i-wheel"></use></svg>
  </button>
  <div class="esc-pop__panel" id="hue-pop" style="--esc-pop-w:17rem">
    <div class="esc-hue">
      <div class="esc-hue__head">…主题色…<span class="esc-hue__readout" data-esc-hue-value>325</span></div>
      <div class="esc-slider esc-slider--hue"><input type="range" min="0" max="360" data-esc-hue-input></div>
      <div class="esc-hue__foot">
        <button class="esc-btn esc-btn--ghost esc-btn--sm" data-esc-hue-reset>默认</button>
        <div class="esc-theme" role="group">…light / dark / auto…</div>
      </div>
    </div>
  </div>
</div>
```

`boot.js` + `esc.js` 已经把值持久化到 `localStorage`（键 `esc:hue` / `esc:theme` / `esc:density`），
所以**同一台机器上所有工具共享同一套外观**。

## 6. 调试用 URL 参数

```
?theme=dark&hue=180&density=compact&motion=none
```

给截图、评审、分享「这个配色」用；参数优先于本地存储，但不会写回。

## 7. 键盘

- 主流程的最后一个输入 + `⌘/Ctrl + Enter` 触发运行（示例工具都这么做），并在按钮上标 `<kbd>⌘↵</kbd>`。
- `Esc` 关浮层；对话框用原生 `<dialog>` 自带。
- 标签页 ← → Home End。

## 8. 数据持久化

只在必要时存，并且**显式**：

```js
localStorage.setItem("my-tool:options", JSON.stringify(options));
```

Esc UI 自己只用 `esc:*` 三个键，不要复用它做业务存储。

## 9. 放进其他框架

### Astro

```astro
---
import "../dist/esc.css";
---
<html lang="zh-CN" data-theme="auto">
  <head><script is:inline src="/dist/boot.js"></script></head>
  <body class="esc-app"><slot /></body>
</html>
```

### Svelte / Vue / React

把 `dist/esc.css` 当全局样式导入一次；行为可以继续用 `data-esc-*`（和框架无冲突，delegated 在 document 上），
也可以只用 token、自己写状态。**不要**把 `.esc-*` 组件再包一层克隆版，覆盖 token 就够。

### Tailwind

两套可以共存：Esc UI 在 `@layer esc.*` 里，Tailwind 的 utilities 在它自己的 layer。
想用 Esc UI 的颜色，直接用 `bg-[var(--esc-surface)]`、`text-[var(--esc-fg-2)]`。

## 10. 三个容易踩的坑

**① 装饰不要靠「小盒子」冒充「边缘」。** 两个真实踩过的坑：

- `body` 上的 `radial-gradient(...) + no-repeat`：渐变**图块**有边界，会在页面约 20% 处留下一条
  硬的水平直线（看着像一条颜色不对的横带）。→ 光晕要放进**自身会淡出**的盒子里（`.esc-glow` 正是这样）。
- `3px 高` 的伪元素 + `border-radius: 16px`：圆角比高度还大，色块会变成一枚**悬浮的透镜**，
  浏览器放大后尤其明显。`.esc-card--accent`、`.esc-alert`、`.esc-toast` 的强调色条原来都是这么
  坏的：放大后能看见一条与边框对不上的「第二条边」。→ 需要贴合边缘的线就用**真边框**：卡片用
  `border-block-start: 2px solid var(--esc-accent)`，提示条 / 通知用 `border-inline-start: 3px solid …`；
  边框由浏览器作为盒子的一部分绘制，天然跟随圆角，任何缩放都不变形（代价只是内边距要补 2px）。

**② 数字不要手写宽度。**
`width: 3.2rem` 在数字变长（1 → 1,234.56）时会跳动。用 `font-variant-numeric: tabular-nums` + `min-width` + 右对齐。

**③ 禁用态别只靠 `opacity` 蒙一层。**
`opacity: .25` 会让用户分不清「禁用」还是「渲染坏了」。WCAG 对 inactive 组件豁免对比度要求，
但形状与文字仍要可辨：本系统用 `opacity: .45` + `pointer-events: none`，并保留按钮的边界与图标。
反过来，**语义错误不要用禁用态表达**——用 `--esc-danger` + 可操作的错误文案。

## 11. 什么时候该新增组件

满足下面任意两条才新增：

1. 现有组件组合后仍然有 > 10 行重复结构；
2. 需要自己的键盘交互；
3. 需要在 3 个以上工具里重复出现。

新增时：写进 `@layer esc.components`、只用 token、带 `:focus-visible`、在 `docs/components.md` 补一行。
