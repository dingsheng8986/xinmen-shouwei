# 心门守卫 · XinMen ShouWei

AI NPC 说服解谜游戏 —— Kiroween 2026 参赛作品（Frankenstein 类）。

NPC 有性格、记忆和信任值：玩家说过的话会被记住，前后矛盾会被当场拆穿。
说服它，靠的不是话术，是诚实、细节和前后一致。

## 玩法

- 每关一位守门人，玩家要在 8 轮对话内把信任值提升到 70 把门说开
- 先选开场白定下「人设」，再在追问池里推进；关键说法会被 NPC 记进记忆槽
- 带前提的说法缺了记忆会被拆穿（-6）；与之前的说法自相矛盾会触发强惩罚
- 当前进度：三关全部可玩——第 1 关「多疑的守门人」、第 2 关「好奇的守门人」、第 3 关「重情的守门人」；三关全过有结语。Day 2（2026-12-02）完成，13 条引擎路径自测通过。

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
- 2026-12-01（Day 1）：脚手架、引擎、第 1 关与全部 `.kiro` 文档由 AI 助手在工作环境中编写，并通过 Node 自测与无头浏览器 UI 冒烟测试。同日用户本人完成 Kiro CLI 设备流登录（`kiro-cli whoami` 验证为 Logged in with Builder ID，dingxiaofeng212@gmail.com），并确认 GitHub 账号 dingsheng8986 后，公开仓库 https://github.com/dingsheng8986/xinmen-shouwei 已建好并推送（PUBLIC，含 /.kiro 与 MIT 协议）。
- 2026-12-02（Day 2）：第 2、3 关数据接入、关卡切换 UI 与三关全过结语由 AI 助手在工作环境中编写，13 条引擎路径自测通过（每关好结局 / 矛盾 / 缺记忆 + 失败 / 重开 / 三关独立）。

## 待办（需要账号持有人本人操作）

- **Didit 身份验证**（领 4,000 Kiro credits 的最后一步）：**用户已于 2026-12-01 决定跳过，不领这 4,000 credits**，所需代码由助手直接编写；此项已关闭，不影响报名、提交与评奖。
- **AWS 账号验证**：2026-12-01 16:36 AWS 来信称账号有可疑活动、Kiro 使用可能受限；同日已按用户指示提交 Kiro 支持表单，AWS 开案 179611889100919，回复预计 24 小时内到 Gmail，届时可能要求进一步验证材料——Day 3 部署前需确认此案进展。
- **演示视频传 YouTube**：12 月 4 日录完后若这边传不上去，由用户用自己的网络传。
