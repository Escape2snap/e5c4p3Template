# 提交与 PR 合并规范

每项改动使用独立分支。**每个 commit 都要签名，提交后立即验签；PR 只用 Create a merge commit 合并。** 这样原始提交的 SHA 和签名都会保留在 `main` 的历史中。

## 1. 从主分支创建工作分支

分支名使用 `<type>/<short-description>`：前缀表示主要目的，描述使用小写英文、数字和连字符。不要直接在 `main` 上提交或推送。

| 用途 | 分支示例 | 提交标题示例 |
|---|---|---|
| 新功能 | `feat/theme-presets` | `feat: 新增主题预设` |
| 功能域明确的新功能 | `feat/slider-ticks` | `feat(slider): 新增刻度标签` |
| 修复 | `fix/zero-hue` | `fix(runtime): 保留零度色相` |
| 布局修复 | `fix/mobile-overflow` | `fix: 消除窄屏横向滚动` |
| 文档 | `docs/commit-workflow` | `docs: 明确签名和合并要求` |
| 重构 | `refactor/theme-sync` | `refactor(runtime): 统一主题同步逻辑` |
| 测试 | `test/contrast` | `test(contrast): 补充零度色相用例` |
| 维护 | `chore/build-scripts` | `chore(build): 整理构建脚本` |

```bash
git status --short --branch  # 先确认工作区干净
git switch main
git pull --ff-only origin main
git switch -c fix/zero-hue
```

## 2. 写提交信息

提交前先用 `git log -5 --format="%h %s%n%b"` 阅读近期提交，了解标题和正文的写法。

使用 `type: 中文摘要` 或 `type(scope): 中文摘要`。冒号用半角，后面留一个空格。`scope` 是可选的功能域；没有明确范围就写 `feat:`，不要写空括号 `feat():`。完整类型见[贡献指南](../CONTRIBUTING.md#type-一览)。

一条提交只做一件事。摘要用中文动词开头，不超过 50 字，不加句号。修复类提交要在正文说明可复现的现象、原因和改法，正文与标题之间空一行。

## 3. 检查变更并签名提交

使用 GPG 签名。首次使用或换机器时，检查 Git 身份、签名密钥和自动签名配置。签名密钥必须对应本机可用的私钥，公钥应已添加到 GitHub 账号。

```bash
git config --get user.name
git config --get user.email
git config --get user.signingkey
git config --get commit.gpgsign
gpg --list-secret-keys --keyid-format LONG
```

建议为本仓库启用 `git config --local commit.gpgsign true`。提交时显式使用大写 `-S`；小写 `-s` 只添加 `Signed-off-by` 声明，不能代替签名。签名失败时先修复配置，不要用 `--no-gpg-sign` 绕过。

以下以运行时修复为例。改了 `src/` 必须重新构建并把相应的 `dist/` 产物一起提交；其他改动按实际路径暂存。

```bash
npm run build
npm run check
git add -- src/js/esc.js dist/esc.js
git diff --cached --check
git diff --cached
git commit -S -m "fix(runtime): 保留零度色相" -m \
  "色相为 0° 时，逻辑或运算会误用默认值 325°。改为仅在读数无效时回退。"
```

## 4. 每次 commit 后立即检查

```bash
git verify-commit HEAD
git log -1 --format="%h %G? %s"
git show --stat --oneline HEAD
git show --check HEAD
git status --short --branch
```

- **签名**：验签成功，自己的提交应显示 `G`（有效签名）。`N` 表示未签名，`B` 表示签名错误；其他非 `G` 状态也要先查明原因。
- **内容**：核对标题、文件列表和改动规模；确认没有空白错误、误提交或遗漏，剩余工作区改动均符合预期。
- **异常**：先停止推送。若仅是自己尚未推送的最新提交漏签，确认暂存区为空后可用 `git commit --amend -S --no-edit` 补签，再重跑全部检查。不要擅自改写已推送的历史。

## 5. 推送、开 PR、合并

推送前检查分支上的所有提交，不只看最后一条。PR 以 `main` 为目标，标题沿用提交标签，正文写明改动原因、影响范围和测试结果。

```bash
git fetch origin
git log --format="%h %G? %s" origin/main..HEAD
git diff --stat origin/main...HEAD
git push -u origin HEAD
gh pr create --base main
```

确认 PR 的目标分支、提交列表、差异、必需检查和评审均符合要求后，**只允许 Merge commit**：

- GitHub 页面选择 **Create a merge commit**。
- 命令行在已核对的 PR 分支上执行 `gh pr merge --merge --match-head-commit "$(git rev-parse HEAD)"`，防止误合并未检查的新提交。
- **禁止 Squash and merge 和 Rebase and merge**，也不要在合并前把分支提交压成一条。若仓库不允许 Merge commit，停止并联系维护者，不要改用其他方式。

合并后确认 PR 状态为 `MERGED`，再同步本地 `main`：

```bash
gh pr view --json state,mergeCommit,url
git switch main
git pull --ff-only origin main
git status --short --branch
```
