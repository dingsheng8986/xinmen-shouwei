# 项目结构（Steering）

```
xinmen-shouwei/
├── index.html          # 单页应用入口：UI 渲染与交互（加载 game.js）
├── style.css           # 全部样式
├── game.js             # 游戏引擎 + 关卡数据（纯状态机，不依赖 DOM）
├── tests/
│   └── selftest.js     # Node 引擎自测（关键路径断言）
├── .kiro/
│   ├── steering/       # 项目级长期约定：product / tech / structure
│   └── specs/
│       └── xinmen-shouwei/   # 本作品的需求 / 设计 / 任务拆分
├── README.md
└── .gitignore          # 注意：不得忽略 .kiro（提交硬性要求）
```

## 约定

- 新增关卡只改 `game.js` 的 `LEVELS` 数据，不改引擎与 UI
- 新增规则先写进 `.kiro/specs/xinmen-shouwei/design.md`，再实现，并补 `tests/selftest.js` 断言
- `.kiro` 目录必须随仓库提交，`.gitignore` 里显式用 `!.kiro/` 保护
