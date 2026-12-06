# 页面尺寸约定

尺寸是**系统常量**，不是每页的造型选择。

两个用同一套模板做出来的工具（`qr.doself.site`、`pdf2png.doself.site`）曾经长出了两张高度
不同的页面：一个把结果区写成 `38rem` 固定、参数栏 `21.5rem`；另一个用
`clamp(30rem, 100dvh - 19rem, 48rem)`、参数栏 `21rem`。并排看就是「同一个东西的两个尺寸」。
本文把这类数字收进 token，写死它们，剩下的才允许自由发挥。

## 一、壳层尺寸（所有工具页共用）

| 部位 | token | 值 | 由谁负责 |
|---|---|---|---|
| 顶栏 | `--esc-bar-h` | `3.25rem`（52px） | `.esc-navbar` |
| 状态栏 | `--esc-statusbar-h` | `2.25rem`（36px，**单行**） | `.esc-statusbar` |
| 页宽 | `--esc-page-max` | `72rem`（1152px） | `.esc-app__main` / `.esc-page` |
| 页边距 | `--esc-page-pad` | `clamp(1rem, 3vw, 2rem)` | 同上 |
| 主体最小高 | （计算值） | `100dvh − 顶栏 − 状态栏` | `.esc-app__main` |
| 参数列 | `--esc-controls-w` | `21rem`（336px） | `.esc-split` 的 aside |
| 结果区 | `--esc-workspace-h` | `clamp(22rem, 100dvh − 24rem, 40rem)` | `.esc-pane--fill` |
| 栅格间距 | `--esc-gap` | `--esc-sp-4`（16px） | `.esc-split` / `.esc-stack` |

断点只有两个：`64rem`（`.esc-split` / `.esc-sidebar` 变单列）、`40rem`（`.esc-grid` 变单列）。

## 二、四条硬规则

1. **不要逐页写宽高。** `--esc-split-aside`、`--esc-pane-h`、`style="height:38rem"` 只允许出现在
   文档站的演示里；工具页一律用默认值。要改就改 token，全站一起改。
2. **高度跟视口走。** 需要固定高度时写成 `clamp(下限, 100dvh − N rem, 上限)`，
   永远不要硬编码一个单独的 rem —— 那正是 38rem vs clamp(30–48rem) 的来源。
3. **状态栏永远单行。** 只放状态（就绪 / 格式 / 编码 / 耗时）；版权、备案、致谢放 `.esc-footer`。
   超长文本由 `.esc-statusbar__item` 省略号截断，而不是换行撑高页面。
4. **一个系列只用一种页宽。** 工具页 72rem；数据密集的看板可以用 `.esc-page--wide`（88rem），
   但同一批工具必须一致，不能这个 72 那个 88。

## 三、标准骨架

```html
<body class="esc-app">
  <header class="esc-navbar">…顶栏…</header>
  <main class="esc-app__main">
    <div class="esc-split">                 <!-- 参数列自动 21rem -->
      <aside class="esc-stack">…参数卡…</aside>
      <section class="esc-pane esc-pane--fill">…结果…</section>
    </div>
  </main>
  <footer class="esc-statusbar">…状态…</footer>
</body>
```

注意上面**没有任何 inline 尺寸**。`.esc-split` 不给 `--esc-split-aside` 就取 `--esc-controls-w`；
`.esc-pane--fill` 不给 `--esc-pane-h` 就取 `--esc-workspace-h`。

`24rem` 是「顶栏 + 状态栏 + 主体内边距 + 标题 + 工具栏」的合计开销，所以**标题 + 工具栏 + 结果区**
正好占满一屏；日志、历史这类次要内容自然落到折线以下，滚动一条就够。

## 四、反例（真实发生过）

| 页面 | 参数列 | 结果区 | 后果 |
|---|---|---|---|
| `qr.doself.site` | `--esc-split-aside: 21.5rem` | `--esc-pane-h: 38rem` 固定 | 1080p 下空一大片，720p 下比视口还高 |
| `pdf2png.doself.site` | `--esc-split-aside: 21rem` | `clamp(30rem, 100dvh − 19rem, 48rem)` | 与上者并排时高度差最多 10rem |

改法：删掉这两处覆盖即可 —— 默认值已经覆盖两边的极端情况。

## 五、要让「两个工具看起来是一套」，只需要对齐这五项

1. 顶栏高度与内边距（`--esc-bar-h`、`--esc-page-pad`）
2. 页宽（`--esc-page-max`）
3. 参数列宽度（`--esc-controls-w`）
4. 结果区高度（`--esc-workspace-h`）
5. 状态栏内容结构（左边状态、右边辅助信息，单行）

字体、圆角、间距、颜色已经全部由 token 统一，不用再对。

## 六、自检

- [ ] 两个不同工具并排（或两个标签页来回切），顶栏 / 状态栏 / 参数列宽度像素级一致
- [ ] 1280×720、1440×900、1920×1080 三档下，结果区高度随视口变化而不是固定值
- [ ] 状态栏单行；把窗口缩窄，文字是省略号截断而不是换行
- [ ] 375px 宽无横向滚动
- [ ] `grep -rn 'esc-pane-h\|esc-split-aside' <工具页>` 只剩注释或没有结果
