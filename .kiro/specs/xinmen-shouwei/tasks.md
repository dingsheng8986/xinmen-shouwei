# 任务拆分（对齐简报 12/1–12/4 排期）

## Day 1 · 2026-12-01
- [x] 项目脚手架：单页 Web 应用（index.html / style.css / game.js），零依赖
- [x] 引擎实现：状态机、信任值、记忆槽、needMem 缺记忆 -6、contraMem 矛盾惩罚（第一天生效）
- [x] 第 1 关完整可玩：开场 3 选 1 + 追问池、8 轮上限、信任条、记忆槽、对话记录、通关/失败/重开
- [x] 自测：Node 引擎 5 条路径断言 + 无头浏览器 UI 冒烟（好结局全程点击）
- [x] `.kiro/` 目录：steering（product/tech/structure）+ specs（requirements/design/tasks）
- [x] `.gitignore` 显式保护 `.kiro`
- [x] 本地 git init + 首次提交
- [x] Kiro CLI 接入：用户 2026-12-01 完成设备流登录，`kiro-cli whoami` 验证通过
- [x] GitHub 公开仓库：https://github.com/dingsheng8986/xinmen-shouwei 已建好并推送（PUBLIC，含 /.kiro 与 MIT 协议）

## Day 2 · 2026-12-02
- [x] 第 2、3 关数据接入 LEVELS（数值见 design.md）——2026-12-02 完成
- [x] 三关全量自测：三条通关路径 + 失败路径 + 重开——13 条路径通过（node tests/selftest.js）
- [x] 三关全过结语页——第 3 关通关后显示简报结语，关卡导航 + 下一关按钮已接入
- [x] 复核 contraMem 无记忆时的 -6 设计决定——保留：无记忆时不构成矛盾，按 -6 / replyNoContra 处理，第 2、3 关自测均覆盖此路径

## Day 3 · 2026-12-03
- [ ] 部署 live URL（静态托管），公开可访问验证
- [ ] 全流程试玩 + 修 bug
- [ ] （可选，加分项）NPC 台词接真实大模型，引擎做裁决层

## Day 4 · 2026-12-04
- [ ] 录 ≤ 3 分钟演示视频（复用旧版 74 秒完整通关打法），传 YouTube
- [ ] 写 Kiro 使用说明，逐项核对提交清单
- [ ] 晚上提交（截止 2026-12-05 06:00 CST）
