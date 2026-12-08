# 通知约定

「通知」在工具里被用得太随意：同一次失败同时出现在 toast、状态栏、alert 三处；
成功也常驻不消失；连点十次复制就叠十个 toast。这里定一套规则。

## 一、先选通道（五选一，一件事只走一个通道）

| 通道 | 什么时候用 | 会消失吗 | 需要响应 | 例子 |
|---|---|---|---|---|
| **toast** `.esc-toast` | 操作已成功、无需响应 | 1.8–6.5 s 自动 | 否 | `已复制` |
| **通知中心** `.esc-notify` | 后台跑完、稍后再看 | 常驻（未读） | 否 | `12 页已导出` |
| **页内 alert** `.esc-alert` | 与某个区域绑定、要解释原因 | 常驻 | 否 | `第 7 页解析失败` |
| **对话框** `.esc-dialog` | 需要用户做决定 | 阻塞 | 是 | `覆盖已有文件？` |
| **状态栏** `.esc-statusbar` | 当前状态（就绪/处理中） | 常驻、极简 | 否 | `正在渲染 3/12` |

**同一件事不许同时走两个通道。** 失败时：状态栏给一句原因（`渲染失败`），alert 给详情，
就不要再 toast 一遍。

## 二、Toast

| 项 | 规格 |
|---|---|
| 位置 | 右下角；≤ 40rem 宽时底部整宽 |
| 条数 | 同时最多 **3** 条，超出淘汰最旧 |
| 时长 | `ok` 1.8 s · `info`/`accent` 4.2 s · `warn` 5 s · `danger` 6.5 s · 带动作 8 s · `timeout: 0` 常驻 |
| 去重 | 同 `title + kind` 连续触发合并为 **×N**（`Esc.toast` 自动） |
| 动作 | 最多一个，≤ 4 字（撤销 / 查看 / 重试） |
| 进度条 | 2 px，颜色 = 语义色；鼠标悬停暂停计时与动画 |
| 关闭 | 一直有 |
| 无障碍 | 容器 `aria-live="polite"`；`kind: "danger"` 的元素用 `role="alert"` |

文案：**标题是结论（≤ 8 字），body 是值或细节，不要重复标题**。

```js
Esc.toast({ title: "已复制", body: "#8B5CC7", kind: "ok" });
Esc.toast({ title: "已删除 3 页", body: "output/scan.pdf", kind: "accent", timeout: 8000,
            action: { label: "撤销", onClick: undo } });
```

## 三、通知中心

```html
<div class="esc-pop esc-notify" data-esc-pop>
  <button class="esc-btn esc-btn--ghost esc-btn--icon esc-notify__trigger" data-esc-pop-trigger
          aria-expanded="false" aria-label="通知">
    <svg class="esc-i"><use href="#i-bell"></use></svg>
    <span class="esc-notify__badge" data-esc-notify-badge hidden>0</span>
  </button>
  <div class="esc-pop__panel esc-notify__panel">
    <div class="esc-notify__head">通知
      <button class="esc-btn esc-btn--ghost esc-btn--sm" data-esc-notify-read-all>全部已读</button></div>
    <ul class="esc-list esc-notify__list" data-esc-notify-list>…</ul>
    <div class="esc-empty esc-notify__empty" data-esc-notify-empty hidden>还没有通知</div>
  </div>
</div>
```

| 项 | 规格 |
|---|---|
| 未读 | 数字徽章（>9 显示 `9+`）+ 每项左侧圆点 + `--esc-accent-soft` 底色，**三处同时表达**，不只靠颜色 |
| 时间 | 当天 `15:42`（等宽），更早 `12-06` |
| 上限 | 20 条，超出删最旧 |
| 已读 | 点任意一项即已读；`全部已读` 清空未读 |
| 空态 | `.esc-notify__empty` 默认隐藏，列表为空时显示 |

`Esc.notify({ title, body, time })` 会插到列表最前、更新徽章；**页面上没有通知中心时自动退化为 toast**。

## 四、不该用通知的地方

- 表单校验 → 用 `.esc-field` 的 error 文案（就地在字段下方）；
- 需要确认 → `.esc-dialog`；
- 每输入一个字就提示 → 状态栏或页内文本；
- 错误详情很长（堆栈、多行原因）→ `.esc-alert`，可滚动可复制。

## 五、反例

1. 连点十次复制 → 十个 toast（现在合并成 `已复制 ×10`）；
2. 成功也常驻 → 用户得手动关；
3. 用 toast 承载「点击修复」→ 1.8 s 就消失，点不到；要么 `timeout: 0`，要么用 alert；
4. 同一次失败同时 toast + 状态栏 + alert 三连。

## 六、自检

- [ ] 同一件事只走一个通道
- [ ] 成功不常驻；错误要么 6.5 s，要么 `timeout: 0` 且可关
- [ ] 连点同一个按钮，toast 合并成 ×N 而不是刷屏
- [ ] 通知中心的未读同时有数字、圆点、底色
- [ ] `danger` 的 toast 有 `role="alert"`
