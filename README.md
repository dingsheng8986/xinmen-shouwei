# 心门守卫 · XinMen ShouWei

AI NPC 说服解谜游戏 —— Kiroween 2026 参赛作品（Frankenstein 类）。

NPC 有性格、记忆和信任值：玩家说过的话会被记住，前后矛盾会被当场拆穿。
说服它，靠的不是话术，是诚实、细节和前后一致。

## 玩法

- 每关一位守门人，玩家要在 8 轮对话内把信任值提升到 70 把门说开
- 先选开场白定下「人设」，再在追问池里推进；关键说法会被 NPC 记进记忆槽
- 带前提的说法缺了记忆会被拆穿（-6）；与之前的说法自相矛盾会触发强惩罚
- 当前进度：第 1 关「多疑的守门人」完整可玩；第 2、3 关 Day 2 接入

## 运行

零依赖单页 Web 应用，任意静态服务器或直接打开即可：

```bash
# 任选其一
python3 -m http.server 8000   # 然后访问 http://localhost:8000
# 或直接用浏览器打开 index.html
```

## 自测

```bash
node tests/selftest.js   # 引擎关键路径断言（好结局 / 矛盾 / 缺记忆 / 失败 / 重开）
```

## 结构

- `game.js` —— 游戏引擎 + 关卡数据（纯状态机，不依赖 DOM，浏览器/Node 双运行）
- `index.html` / `style.css` —— UI
- `.kiro/` —— Kiro steering 与 spec 文档（提交硬性要求，随仓库提交）
- 设计规格见 `.kiro/specs/xinmen-shouwei/`（requirements / design / tasks）

## 开发方式（如实记录）

- 本项目按 `.kiro/specs/xinmen-shouwei/` 中的规格开发；`.kiro/steering/` 与 spec 文档已就位，项目结构按 Kiro 的 steering/spec 约定组织。
- 2026-12-01（Day 1）：脚手架、引擎、第 1 关与全部 `.kiro` 文档由 AI 助手在工作环境中编写，并通过 Node 自测与无头浏览器 UI 冒烟测试。Kiro CLI 3.8.0 已下载到工作区（`~/workspace/kiroween/tools/`），但**尚未登录**——登录需要账号持有人本人完成（见下「待办阻塞」），登录后将用 Kiro CLI/IDE 在本仓库内继续 Day 2–4 的开发，届时更新本节与提交说明中的 Kiro 使用说明。

## 待办阻塞（需要账号持有人本人操作）

1. **Kiro 登录**：运行 `kiro-cli login`（或打开 Kiro IDE），用已领取 Kiroween 参赛资格的 Kiro 账号登录（即 2026-11-28 注册、用于领取 4,000 credits 的那个账号）。登录完成后，助手即可接手用 Kiro 在本仓库内继续开发。
2. **GitHub 仓库**：本机 `gh` 未登录，且尚无已确认的 GitHub 账号。需要先注册/登录 GitHub 并 `gh auth login`，之后助手即可建公开仓库 `xinmen-shouwei` 并推送（仓库根目录含 `/.kiro`，已由 `.gitignore` 显式保护）。本地 git 仓库与首次提交已备好。
3. **Didit 身份验证**（领 4,000 Kiro credits 的最后一步）：验证邮件已于 2026-11-29 23:39 到达 Gmail，需本人完成自拍 + 证件验证（仅 3 次机会；Devpost 资料名 xiaofeng ding 与证件姓名对应，无需改名）。兑换码须在 2026-12-04 前兑换。
