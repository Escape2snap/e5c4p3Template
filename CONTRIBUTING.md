# 提交信息规范

完整流程见[提交与 PR 合并规范](docs/commits.md)。每个提交必须签名并在提交后验签；PR 只用 **Create a merge commit**。

本仓库使用 [Conventional Commits](https://www.conventionalcommits.org/zh-hans/)：

```
<type>: <subject>
或 <type>(<scope>): <subject>

[body]

[footer]
```

## type 一览

| type | 用在什么上 | 例子 |
|---|---|---|
| `feat` | 新增能力：组件、token、图标、运行时、示例、模板 | `feat(components): 滑块与选择控件` |
| `fix` | 修错误：视觉缺陷、行为 bug、对比度不达标 | `fix(runtime): 拖动色相滑块即时生效` |
| `docs` | 文档、注释、README、截图 | `docs: 补充提交信息规范` |
| `chore` | 杂务：仓库初始化、构建产物、依赖、脚本 | `chore(build): 生成 dist 产物` |
| `test` | 测试与审计脚本（本仓库的对比度审计属于此类） | `test(contrast): 全色相 WCAG 审计` |
| `refactor` | 不改行为的重写 | `refactor(slider): 抽出 --esc-thumb 尺寸令牌` |
| `perf` | 只优化性能 | `perf(tokens): 减少重复的 color-mix 计算` |
| `style` | 只改格式（缩进、引号、排序），不改语义 | `style: 统一两空格缩进` |
| `build` | 构建系统、打包配置 | `build: 输出未压缩与压缩两份 CSS` |
| `ci` | CI / 部署配置 | `ci: 增加对比度检查任务` |
| `revert` | 回滚某次提交 | `revert: feat(components): 自定义 select` |

## scope 约定

`scope` 可选。可以写 `feat: 新增主题预设`、`fix: 消除横向滚动`；有明确范围时写 `feat(slider): 新增刻度标签`。
用**功能域**而不是文件名，方便 `git log --grep` 过滤：

`tokens` · `layout` · `components` · `slider` · `field` · `icons` · `runtime` · `fonts` ·
`showcase` · `examples` · `starter` · `build` · `contrast` · `repo`

## subject 写法

- 中文，动词开头，**不加句号**，不超过 50 字；
- 说清「做了什么」而不是「哪个文件」；
- 需要解释原因时写在 body 里（空行分隔），一条 commit 只做一件事。

## 示例

```bash
git commit -S -m "fix(components): 强调卡片改用真边框，去掉透镜状伪元素" -m \
  "3px 高的伪元素配 16px 圆角会渲染成一枚悬浮透镜，浏览器放大后尤其明显。改用真边框，任何缩放都贴合圆角。"
git verify-commit HEAD

git commit -S -m "feat(runtime): 新增 data-esc-* 声明式运行时" -m \
  "弹层、对话框、标签页、复制、滑块读数、拖拽区全部靠属性挂载，不写 JS 也能用。"
git verify-commit HEAD
```

## 提交前

```bash
npm run build    # 改了 src/ 就要重新生成 dist/
npm run check    # 对比度审计：任意色相、明暗两套都必须全绿
```

## 分支与合并

- `main` 始终保持可构建、可预览。
- 从 `main` 创建独立分支，按用途命名，例如 `feat/theme-presets`、`fix/zero-hue`、`docs/commit-workflow`。
- 每次提交后检查签名、提交内容和工作区，检查通过后再推送。
- 通过 PR 合入 `main`，保留原始提交与签名。只允许 `gh pr merge --merge`，禁止 Squash 和 Rebase 合并。
