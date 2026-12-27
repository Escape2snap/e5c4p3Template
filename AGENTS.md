# 在这个项目里工作（给 AI 代理的约定）

本项目用 **Esc UI** 做界面。Esc UI 不是「可选样式库」，而是本仓库的**设计语言契约**：
一致性优先于个人偏好。开工前先读：

1. `README.md`（整体与色相模型）
2. `docs/components.md`（有哪些 class、怎么组合）
3. `docs/patterns.md`（页面骨架、参数区、结果区怎么写）
4. `docs/sizing.md`（页宽、参数列、结果区高度——尺寸只走 token）
5. `docs/content.md`（单位、数字格式、状态文案、图标语义）
6. `docs/notifications.md`（toast / 通知中心 / alert / 对话框怎么选）

## 硬规则

1. **不写死颜色**。只用 `--esc-*` token；确需新色则新增 token 并在说明里写用途。
2. **不写死尺寸**。间距用 `--esc-sp-*`，控件高度用 `--esc-h-*`，圆角用 `--esc-r-*`。
3. **不新造控件样式**。先找 `.esc-btn / .esc-field / .esc-slider / .esc-list …`；能组合就不新增。
4. **状态色只用语义 token**：`--esc-ok / --esc-warn / --esc-danger / --esc-info`；永远不要用强调色表达错误。
5. **数字一律** `esc-mono`（等宽）+ `tabular-nums`；标签在上、值在右。
6. **卡片头/底部、列表分隔用虚线**（`--esc-hair-strong dashed var(--esc-line)`）；实线只用于结构外框。
7. **动效只用** `--esc-t-*` + `--esc-ease*`，并乘 `var(--esc-speed)` 以尊重 reduced-motion。
8. **可访问性是验收项**：图标按钮必须有 `aria-label`；状态用 `aria-pressed / aria-selected /
   aria-current / aria-expanded` 表达，而不是只加一个视觉 class。
9. **不要靠特异性打架**：新组件写进 `@layer esc.components`，项目覆盖写在 layer 之外。
10. **不要移除 `outline`、不要用 `!important`**（除非在 `docs/patterns.md` 里记录过原因）。
11. **不逐页改尺寸**：页宽、参数列、结果区高度全部走 token（见 `docs/sizing.md`）。
    `.esc-split` 不给 `--esc-split-aside`、`.esc-pane--fill` 不给 `--esc-pane-h`，需要变就改全局 token；
    状态栏只放状态，且必须单行。
    版权 / 构建信息 / 备案号进 `.esc-footer`（三层：`__meta` / `__links` / `__legal`，链接用 `__link`）。
12. **纹理只有两种**：空画布用 `.esc-stage--dots`（点阵），空态卡用 `.esc-empty`（自带斜纹），
    间距与浓度走 `--esc-texture-*`。不要自己写 18px / 7px 的渐变，也不要把两种纹理叠在同一区域。
13. **数字与状态照 `docs/content.md` 写**：体积只用 KB/MB（不用 MiB）、时长 `< 1s` 用 ms 否则 s、
    范围用 `–`、千分位；状态四态固定（就绪 / 处理中 / 完成 / 失败），换状态必须换文案；
    一屏只允许一个 `.esc-btn--primary`，主操作带 `<kbd>⌘↵</kbd>`。
14. **一件事只走一个通知通道**：成功用 `Esc.toast`（自动消失）、后台结果用 `Esc.notify`、
     需要解释用 `.esc-alert`、需要决定用 `.esc-dialog`；失败时状态栏给一句原因即可，不要三连。

## 新页面骨架

```html
<body class="esc-app">
  <header class="esc-navbar">…</header>        <!-- 品牌 + 导航 + 色相 / 亮暗 -->
  <main class="esc-app__main">
    <div class="esc-stack">                        <!-- 默认 16px 节奏 -->
      <header class="esc-page-head">…标题 / lede / aside…</header>
      <div class="esc-split">                      <!-- 参数列自动 21rem，不写 inline 尺寸 -->
        <aside class="esc-stack">…参数卡片…</aside>
        <section class="esc-pane esc-pane--fill">…结果…</section>
      </div>
    </div>
  </main>
  <footer class="esc-statusbar">…</footer>
</body>
```

## 提交前自检

- [ ] 深浅两套都看过（`?theme=dark` / `?theme=light`）
- [ ] 至少试过三个色相（如 0 / 150 / 300），没有哪个让文字读不清
- [ ] 窄屏 375px 不横向滚动
- [ ] 只用键盘能走完主流程（Tab / Enter / Esc）
- [ ] 所有数字等宽、右对齐、单位有出处
- [ ] `grep -rn "#[0-9a-fA-F]\{6\}" src/` 没有新增硬编码颜色
- [ ] `npm run check` 通过
- [ ] 和同一系列的另一页并排看，顶栏 / 状态栏 / 参数列宽度一致
- [ ] 数字单位 / 时长 / 千分位符合 `docs/content.md`，一屏只有一个 primary
- [ ] 同一件事没有同时出现在 toast 与 alert/状态栏
- [ ] 改了 `src/` 就 `npm run build`，并把 `dist/` 一起提交

## 提交

提交或合并前先读 [提交与 PR 合并规范](docs/commits.md) 和 [提交信息规范](CONTRIBUTING.md)。

- 从 `main` 创建 `feat/`、`fix/`、`docs/` 等独立分支，不直接向 `main` 推送。
- 一条提交只做一件事，标题用 `feat:`、`fix:`、`feat(slider):` 等前缀；修复类正文写明现象、原因和改法。
- 每次用 `git commit -S` 签名，立即执行 `git verify-commit HEAD`、`git show --stat --oneline HEAD`、`git show --check HEAD` 和 `git status --short --branch`。异常时停止推送。
- PR 只允许 **Create a merge commit**（`gh pr merge --merge`），禁止 Squash 和 Rebase 合并。

## 已经踩过的坑（别再踩）

见 `docs/patterns.md` 第 10 节，其中两条最容易重犯：

1. 装饰性渐变画在 `body` 上 → 渐变图块有边界，会在页面 20% 高度留一条硬线。
2. 用「小高度 + 大圆角」的伪元素冒充边缘 → 放大后变成一枚悬浮透镜。要贴边的线就用**真边框**。
