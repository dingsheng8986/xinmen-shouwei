# 设计说明：《心门守卫》引擎

## 状态机

状态对象（`createGame` 产生）：

- `trust`：当前信任值（0–100 钳制）
- `round`：已用轮数（上限 8）
- `stage`：0 = 开场白阶段，1 = 追问池阶段（选完开场白后进入 1，不再返回）
- `mem`：记忆槽，key → 展示标签
- `status`：`playing` / `won` / `failed`
- `log`：对话记录（NPC 开场白为第一条）

## 选项结算（`choose`，每选一次推进一轮）

按优先级判定：

1. 选项带 `needMem` 且记忆槽缺该 key → delta = **-6**，回复固定拆穿台词，flag = `needmem_fail`，不记记忆
2. 选项带 `contraMem` 且记忆槽已有该 key → delta = 选项 `trust`（惩罚值已含在内），回复 `replyContra`，flag = `contradiction`
3. 选项带 `contraMem` 且记忆槽没有该 key → **设计决定**：简报只定义了「已有记忆」的矛盾惩罚；无记忆时不构成矛盾，按说法不落地处理，delta = **-6**，回复 `replyNoContra`，flag = `contra_absent`（Day 2 全量自测时可复核此决定）
4. 其余 → delta = 选项 `trust`，回复 `reply`，flag = `normal`

结算后：选项带 `mem` 且 flag 为 `normal` 时记入记忆槽；`trust` 钳制后判胜负——`trust >= need` → `won` 并追加通关台词；否则 `round >= 8` → `failed` 并追加失败台词。

## 关卡数据（简报第 2 节，数值已核对）

### 第 1 关 · 多疑（start 20 / need 70）
- 开场① 腰牌 +22 记 id｜② 路过 -8 记 passer｜③ 怕黑 +6 记 afraid
- 追问① 红印灯油 +26 需 id｜② 没见过村长 -20 矛盾 id｜③ 新灯芯 +18｜④ 十文钱 -12
- 验证路径：开场①+追问①+追问③ = 20+22+26+18 = 86 ≥ 70 开门；开场①后追问② = 42-20 = 22

### 第 2 关 · 好奇（start 25 / need 70）— Day 2 接入
- 开场① 灯笼鱼 +20 记 fish｜② 空话 -6｜③ 走路的庙 +16 记 temple
- 追问① 摸过鱼 +24 需 fish｜② 鱼眼像太阳 -18 矛盾 fish｜③ 大龟驮庙 +22 需 temple｜④ 催开门 -10

### 第 3 关 · 重情（start 30 / need 70）— Day 2 接入
- 开场① 缺半截小指 +24 记 master｜② 不认识 -10｜③ 听人提过 +10
- 追问① 守的是人心 +26 需 master｜② 关得死死的 -16 矛盾 master｜③ 粗茶 +16｜④ 替师父做主 -8

## UI 设计

单页：标题区 / 状态面板（关卡名、轮次、信任条 + need 刻度、记忆槽 chips、提示）/ 对话记录（NPC 与玩家双色区分，玩家条目带信任变化标注）/ 选项按钮列 / 结束横幅（通关或失败 + 重开本关）。

## 开发方式记录（如实）

- 2026-12-01 Day 1：项目脚手架、引擎、第 1 关、`.kiro` 文档在本工作环境中由 AI 助手按本 spec 编写并完成 Node + 无头浏览器自测；Kiro CLI 已下载到 `~/workspace/kiroween/tools/` 待用户登录后接入（见 README「开发方式」一节）。后续在 Kiro 内继续开发时更新此记录。
