# 组件参考

命名：`esc-块` + `__元素` + `--变体`。所有视觉值都来自 token，不写死。
状态一律用 ARIA 表达（`aria-pressed` / `aria-selected` / `aria-current` / `aria-expanded` / `aria-invalid`），
JavaScript 只需要切换这些属性，不需要关心样式细节。

## 目录

[布局](#布局) · [表面](#表面) · [按钮](#按钮) · [字段](#字段) · [滑块](#滑块) · [选择控件](#选择控件) ·
[列表与表格](#列表与表格) · [导航](#导航) · [浮层](#浮层) · [反馈](#反馈) · [数据展示](#数据展示) ·
[JS 属性](#js-属性) · [JS API](#js-api)

页面尺寸（页宽、参数列、结果区高度）见 [sizing.md](sizing.md)。

---

## 布局

| class | 说明 |
|---|---|
| `.esc-page` | 限宽容器（`--esc-page-max`，变体 `--narrow` `--wide` `--full`） |
| `.esc-page-head` | 工具页头：`__main`（`__title` + `__lede`）/ `__aside`（按钮组 或 `__kpi`，KPI 之间用 `__sep`） |
| `.esc-flow` | 顶层区块的垂直节奏（默认 `--esc-sp-8`） |
| `.esc-stack` | 纵向 flex；`--tight` `--loose`；单点改节奏：`style="--esc-gap:var(--esc-sp-6)"` |
| `.esc-row` | 横向 flex + wrap；`--nowrap` `--between` `--center` `--end` `--start` `--baseline` |
| `.esc-grid` | 自适应网格（`--esc-min` 控制最小列宽）；`--2/3/4` 固定列；`--dense` `--wide` |
| `.esc-split` | 左控件 / 右工作区；aside 默认 `--esc-controls-w`（21rem），<64rem 自动竖排；`--reverse` `--even`。**不要在页面里覆盖宽度** |
| `.esc-sidebar` | 主内容 + 侧栏（`--start` 反向）；侧栏用 `.esc-aside` 自动 sticky |
| `.esc-push` / `.esc-grow` / `.esc-fill` | 推右 / 撑满剩余 / 宽 100% |

## 表面

| class | 层级 | 用途 |
|---|---|---|
| `.esc-card` | surface | 内容卡片；`--flush` `--flat` `--well` `--soft` `--accent` `--link` `--clip` |
| `.esc-card__head` / `__body` / `__foot` | | 头/底用虚线分隔；`__head--plain` 去掉虚线 |
| `.esc-well` | well | 内凹容器（代码、读数、drop）；`--flush` `--scroll` |
| `.esc-pane` | surface | 独立滚动的工作区：`__head` `__body` `__foot`；`--fill` 撑满 `--esc-workspace-h`（不要写死高度） |
| `.esc-stage` | well | 画布（canvas / img 的容器）：`--dots` 空画布点阵、`--plain` 无纹理；默认 `flex:1` 撑满父级，独立使用时才设 `--esc-stage-h`（默认 17rem） |
| `.esc-texture--dots` / `--hatch` / `--grid` | | 纯纹理工具类：空画布 / 空态 / 对齐参考（见 foundations） |
| `.esc-scope` | | 主题小岛（`data-theme` + `.esc-scope`） |
| `.esc-title` | | 带 3px 色相条的小标题；`--sm` `--bare` `--sub` |
| `.esc-eyebrow` | | 12px 大写微标签（区块上方） |
| `.esc-divider` | | 虚线分隔；`--solid` `--accent` `--vertical` |
| `.esc-sep` | | 「—— 标签 ——」式分隔 |
| `.esc-empty` | | 空状态：`__icon` `__title` `__desc`；自带斜纹，`--plain` 去掉（放进画布时用） |
| `.esc-acc` | | `<details>` 折叠块：`summary` + `.esc-acc__body` |

## 按钮

```html
<button class="esc-btn esc-btn--primary">运行</button>
```

| 变体 | 含义 |
|---|---|
| （默认） | 中性填充，次要动作 |
| `--primary` | 最可能的下一步，一屏最多一个 |
| `--soft` | 强调色调，可重复使用 |
| `--outline` | 三级，背景较花时用 |
| `--ghost` | 纯图标 / 工具栏 / 菜单触发器 |
| `--danger` / `--danger-soft` | 破坏性；`--danger` 只用于最终确认 |
| `--ok` | 正向确认（发布、通过） |

尺寸 `--sm`（28px）/ 默认（36px）/ `--lg`（44px）；`--wide` 通栏；`--icon` 正方形；
加载态 `.is-busy`；开关态 `aria-pressed="true"`；`.esc-btn-group` 连接相邻按钮。

其余动作：`.esc-link`（虚线链接 + hover 展开底色）、`.esc-fab`（浮动按钮）、`.esc-iconbtn`（极简图标按钮）。

## 字段

```html
<div class="esc-field">
  <div class="esc-field__top">
    <label class="esc-field__label" for="w">宽度</label>
    <span class="esc-field__hint">px</span>
  </div>
  <input class="esc-input" id="w" type="number" value="1080">
  <span class="esc-field__hint">导出时按此宽度等比缩放。</span>
</div>
```

| class | 说明 |
|---|---|
| `.esc-input` / `.esc-textarea` | 文本控件；`--mono` `--sm` `--lg` `--pill` |
| `.esc-select` | 包裹 `<select>`，负责箭头与内边距 |
| `.esc-input-group` | 前缀 / 后缀：`__addon`、`__btn` |
| `.esc-stepper` | − 值 + ；`__btn` 配 `data-esc-step`，`__value` 是 number input |
| `.esc-field--row` | 设置项：左标签右控件（窄屏自动堆叠） |
| `.esc-fieldset` / `__legend` | 一组字段 |
| `.esc-field.is-invalid` / `aria-invalid="true"` | 错误态（红色描边 + 焦点环） |
| `.esc-count` | 字数计数（`.is-over` 变红） |

原生 `input/textarea/select` 即使不加 class 也有基础样式（`:where()` 零特异性，随时可覆盖）。

## 滑块

```html
<div class="esc-slider">
  <div class="esc-slider__head">
    <span class="esc-slider__label">质量</span>
    <span class="esc-slider__value" data-esc-value data-esc-unit="%">82</span>
  </div>
  <input type="range" min="1" max="100" value="82">
</div>
```

- JS 在 `input` 事件里写 `--esc-p`（填充比例）并同步 `.esc-slider__value`。
- 变体：`--ticks`（10 格刻度）、`--thin`、`--thick`、`--hue`（彩虹轨道，全局色相用）。
- 刻度文字用 `.esc-slider__scale--ruler`，每个标签给一个 `--f`（0–1 的比例），标签会**正对**拇指位置：
  `style="--f:0.3333"`。首尾标签自动贴齐轨道两端，不会溢出。
- 区间：`.esc-range2[data-esc-range2]` 内放两个 range，JS 写 `--esc-from/--esc-to`。
- 没有 JS 时滑块仍可用，只是轨道不填色。

## 选择控件

| 组件 | 标记 | 说明 |
|---|---|---|
| 开关 | `<label class="esc-switch"><input type="checkbox" role="switch"><span class="esc-switch__track"></span>标签</label>` | `--sm` 小号 |
| 复选 | `<label class="esc-check"><input type="checkbox"><span class="esc-check__box"></span><span class="esc-check__text">…</span></label>` | 支持 `:indeterminate` |
| 单选 | 同上，`.esc-radio` / `.esc-radio__box` | |
| 分段 | `.esc-seg` > `.esc-seg__item` > `input[type=radio]` | `--pill` `--fill` `--sm` |
| 标签片 | `.esc-chip` + `aria-pressed` | 过滤、多选 |
| 选择卡 | `.esc-choice` > `input` + `.esc-choice__icon/__text/__title/__desc` | 整块可点 |

未包裹的原生 `input[type=checkbox]` 会回落到 `accent-color`，不会变成裸控件。

## 列表与表格

```html
<ul class="esc-list">
  <li class="esc-list__item" aria-selected="true">
    <span class="esc-list__lead"><svg class="esc-i"><use href="#i-image"></use></svg></span>
    <div class="esc-list__body">
      <span class="esc-list__title">banner.jpg</span>
      <span class="esc-list__sub">1920 × 1080 · 1.2 MB</span>
    </div>
    <span class="esc-list__trail">JPG</span>
  </li>
</ul>
```

| class | 说明 |
|---|---|
| `.esc-list` | `--divided`（虚线分隔）`--card`（自带卡片底） |
| `.esc-list__item` | `aria-selected="true"` = 色调底 + 左侧色条 + 内缩 |
| `.esc-menu` | 弹出菜单：`__item`、`__label`、`__sep`、`__trail`、`--danger` |
| `.esc-kv` | 描述列表；`--leader` 变体带引导虚线 |
| `.esc-table-wrap` + `.esc-table` | 表头吸顶、虚线行、hover 高亮；`--compact` `--zebra`；数字列用 `.esc-table__num` |
| `.esc-tree` | `<details>` 嵌套树 |
| `.esc-log` | 等宽日志行：`__time` `__level` `__msg` |

## 导航

| 组件 | 说明 |
|---|---|
| `.esc-navbar` | 顶栏（blur + hairline）；`__inner` `__actions`；`--solid` 去掉模糊 |
| `.esc-nav` + `.esc-nav__link` | 顶栏导航；当前项 `aria-current="page"` |
| `.esc-tabs[data-esc-tabs]` | 标签页：每个 `tab` 的 `aria-controls` 指向对应 `tabpanel` 的 `id`，面板用 `aria-labelledby` 指回标签。滑动指示器，键盘 ← → Home End；`--pill` 变体 |
| `.esc-sidenav` | 侧栏导航：`__group` `__link` `__count` |
| `.esc-crumbs` | 面包屑 |
| `.esc-pagination` | 分页 |
| `.esc-footer` | 页脚：`__inner`（左 `__meta` / 右 `__links`）+ `__legal`（备案等，居中）；链接用 `__link`（虚线下划线 → hover 变强调色）；`--center` 单行居中、`--plain` 去掉上分隔线 |

## 浮层

| 组件 | 说明 |
|---|---|
| `.esc-pop` + `[data-esc-pop-trigger]` + `.esc-pop__panel` | 弹层；点外部 / Esc 关闭；`--start` `--up` `--center` 定方向；`--esc-pop-w` 控宽 |
| `dialog.esc-dialog` | 原生对话框；`__head` `__body` `__foot`；`--sm` `--lg` `--sheet`；点遮罩关闭 |
| `.esc-toasts` | toast 容器（由 `Esc.toast()` 自动创建） |
| `.esc-notify` | 通知中心：铃铛 + `__badge` 未读数 + `__panel`（`__head` / `__list` / `__item`（`is-unread`）/ `__empty`）；`Esc.notify()` 写入 |
| `[data-tip="…"]` | 纯 CSS tooltip；`data-tip-pos="bottom\|start"` |

## 反馈

| 组件 | 说明 |
|---|---|
| `.esc-badge` | 徽章：`--accent/--ok/--warn/--danger/--info/--outline/--mono`，`--pill` |
| `.esc-dot` | 状态点：`--ok/--warn/--danger/--info/--accent`，`--pulse` `--lg` |
| `.esc-alert` | 提示条：默认强调色；`--ok/--warn/--danger/--info/--neutral`；`__icon` `__text` `__title` `__body` `__close`。左侧色条是真实的 `border-inline-start`，会跟随圆角 |
| `.esc-progress` | 进度条：内部 `.esc-progress__fill`，值由 `--esc-p` 或 `data-esc-progress` 给；`--indeterminate` `--ok/--warn/--danger` |
| `.esc-meter` | 分段电量条；`__seg` + `.is-on/.is-warn/.is-danger` |
| `.esc-spinner` / `.esc-dots` | 加载指示 |
| `.esc-skeleton` | 骨架屏（宽度用 inline style 控制） |

## 数据展示

| 组件 | 说明 |
|---|---|
| `.esc-stat` | 标签 / 大数字 / 脚注；`__label` `__value` `__unit` `__foot`；`--inline` 紧凑页头指标条 |
| `.esc-readout` | 结果的等宽大读数；`--lg` `--sm` `--accent` |
| `.esc-code` | 代码块：`__head`（文件名 + 复制）+ `__pre` |
| `.esc-copy` | 复制按钮（`.is-done` 切 √），配 `data-esc-copy` |
| `.esc-swatches` / `.esc-swatch` | 色卡；`__chip`（`--c`）`__label` `__value` |
| `.esc-drop` | 拖拽区（`data-esc-drop`），拖入或通过内部文件输入框选择时触发 `esc:files` |
| `.esc-steps` / `--stack` | 步骤条；`.is-done` `.is-current` |
| `.esc-timeline` | 时间线；`__time` `__title` `__body` |
| `.esc-spark` | 迷你柱图（`<i style="--h:60%">`） |
| `.esc-avatar` | 头像（`--square`） |

## JS 属性

| 属性 | 作用 |
|---|---|
| `data-esc-pop` / `data-esc-pop-trigger` | 弹层开关（点外部、Esc 关闭） |
| `data-esc-dialog-open="#id"` / `data-esc-dialog-close` | 打开 / 关闭原生 dialog |
| `data-esc-tabs` | 标签页逻辑 + 指示器 |
| `data-esc-theme-opt="light\|dark\|auto"` | 主题按钮（自动同步 `aria-pressed`） |
| `data-esc-theme-cycle` | 循环切换主题；内部 `data-icon-for` 自动显隐 |
| `data-esc-hue-input` / `data-esc-hue-value` / `data-esc-hue-preset` / `data-esc-hue-reset` | 色相控制 |
| `data-esc-density-toggle` | 切换紧凑 / 标准 |
| `data-esc-copy="#sel"` / `data-esc-copy-text` | 复制 |
| `data-esc-dismiss` | 移除最近的 alert / toast |
| `data-esc-step="±1"` | 数字步进 |
| `data-esc-value` / `data-esc-unit` / `data-esc-out` / `data-esc-digits` | 滑块读数 |
| `data-esc-range2` | 双滑块区间 |
| `data-esc-drop` | 拖拽区（`esc:files` 事件，`detail.files`） |
| `data-esc-progress="42"` | 设置进度 |
| `data-esc-rise-group` | 子项依次入场（自动写 `--esc-i`） |
| `data-tip="…"` / `data-tip-pos` | tooltip |

## JS API

```js
import Esc from "./dist/esc.js";   // 或 window.Esc

Esc.setHue(180);  Esc.getHue();  Esc.resetHue();
Esc.setTheme("dark");  Esc.toggleTheme();  Esc.cycleTheme();  Esc.resolvedTheme();
Esc.setDensity("compact");
Esc.toast({ title: "已保存", body: "3 个文件", kind: "ok", timeout: 2000 });
Esc.notify({ title: "12 页已导出", body: "output/banner-*.png" });   // 无通知中心时退化为 toast
await Esc.copy("文本");
Esc.openDialog("#confirm");  Esc.closeDialog();
Esc.init(document);            // 给动态插入的 DOM 补初始化
```

事件（`document`）：`esc:hue`、`esc:theme`、`esc:tab`。

## 键盘

| 键 | 行为 |
|---|---|
| `Tab` / `Shift+Tab` | 焦点前后移动（顺序 = 视觉顺序） |
| `Esc` | 关闭最上层弹层 / 对话框 |
| `←` `→` `Home` `End` | 标签页之间切换 |
| `Space` / `Enter` | 激活按钮、切换开关、选中单选 |
| `⌘/Ctrl + Enter` | 由具体工具约定（示例工具都用它触发运行） |
