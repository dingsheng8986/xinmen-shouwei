# 技术说明（Steering）

## 技术栈

- 纯原生 HTML / CSS / JavaScript，零依赖、零构建步骤
- `index.html` 直接以静态文件方式部署即可运行（任意静态托管 / GitHub Pages）
- 游戏引擎与 UI 分离：`game.js` 是不依赖 DOM 的纯状态机，可在浏览器和 Node 下双运行

## 架构约定

- 关卡全部数据驱动：关卡定义（开场白、追问池、信任值、记忆标记、台词）写在 `game.js` 的 `LEVELS` 数组里，引擎不写死任何一关的内容
- 引擎对外接口：`createGame(levelIndex)`、`availableOptions(state)`、`choose(state, optionIndex)`
- 信任值钳制在 0–100；每关开始时信任按该关 `start` 重置、记忆清空
- 规则常量集中在 `game.js` 顶部（`MAX_ROUNDS`、`NEEDMEM_FAIL_DELTA` 等），改规则只改一处

## 测试

- `tests/selftest.js`：Node 直接驱动引擎，断言每关的关键路径（好结局 / 矛盾 / 缺记忆 / 失败 / 重开）
- UI 冒烟：无头浏览器加载 `index.html` 点完一遍通关路径，检查信任条、记忆槽、结束横幅与控制台无报错

## 约束

- 不引入框架和打包工具；不依赖任何外部服务（保底线版本离线可玩）
- 加分项接入大模型时，状态机裁决逻辑不得被模型输出绕过：模型只生成台词，信任值 / 记忆 / 矛盾判定永远由引擎裁决
