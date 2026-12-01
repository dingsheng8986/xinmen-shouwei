/*
 * 第 1 关自测：直接驱动 game.js 引擎，验证简报规格的关键路径。
 * 运行：node tests/selftest.js
 */
'use strict';
const assert = require('node:assert');
const XinMen = require('../game.js');

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log('  ✓ ' + name);
}

console.log('第 1 关 · 多疑的守门人（start 20, need 70, 8 轮）');

// 路径 1（简报指定好结局）：开场① → 追问① → 追问③ 应达标开门
check('好结局路径：开场①+追问①+追问③ 达标开门', () => {
  const s = XinMen.createGame(0);
  assert.strictEqual(s.trust, 20);
  let ev = XinMen.choose(s, 0); // 开场① +22, 记 id
  assert.strictEqual(ev.delta, 22);
  assert.strictEqual(ev.trust, 42);
  assert.ok(s.mem.id, '应记住 id');
  ev = XinMen.choose(s, 0); // 追问① +26（有 id 记忆）
  assert.strictEqual(ev.delta, 26);
  assert.strictEqual(ev.trust, 68);
  assert.strictEqual(ev.status, 'playing');
  ev = XinMen.choose(s, 2); // 追问③ +18
  assert.strictEqual(ev.delta, 18);
  assert.strictEqual(ev.trust, 86);
  assert.strictEqual(ev.status, 'won');
  assert.strictEqual(ev.round, 3);
});

// 路径 2（简报指定矛盾路径）：开场① 后选追问② 应吃 -20
check('矛盾路径：开场①后追问② 吃 -20（42 → 22）', () => {
  const s = XinMen.createGame(0);
  XinMen.choose(s, 0); // 开场① → 42, mem id
  const ev = XinMen.choose(s, 1); // 追问② contraMem id
  assert.strictEqual(ev.flag, 'contradiction');
  assert.strictEqual(ev.delta, -20);
  assert.strictEqual(ev.trust, 22);
  assert.strictEqual(ev.status, 'playing');
});

// 路径 3：缺记忆校验 —— 开场②（passer）后选追问① 应为 -6 且回简报原台词
check('缺记忆路径：无 id 时追问① 收益变 -6，台词为简报原文', () => {
  const s = XinMen.createGame(0);
  XinMen.choose(s, 1); // 开场② -8 → 12, 记 passer
  assert.strictEqual(s.trust, 12);
  const ev = XinMen.choose(s, 0); // 追问① needMem id，缺记忆
  assert.strictEqual(ev.flag, 'needmem_fail');
  assert.strictEqual(ev.delta, -6);
  assert.strictEqual(ev.trust, 6);
  assert.strictEqual(ev.reply, '你说的这些……跟你之前的来历对不上，我听着像现编的');
});

// 路径 4：失败路径 —— 8 轮用完未达标应判失败
check('失败路径：8 轮用完未达标判 failed', () => {
  const s = XinMen.createGame(0);
  XinMen.choose(s, 1); // 开场② -8 → 12（第 1 轮）
  let ev;
  for (let i = 0; i < 7; i += 1) {
    ev = XinMen.choose(s, 3); // 追问④ -12，信任钳制在 0
  }
  assert.strictEqual(ev.round, 8);
  assert.strictEqual(ev.status, 'failed');
  assert.strictEqual(s.trust, 0);
});

// 路径 5：重开本关 —— 新局状态完全重置
check('重开本关：信任/轮次/记忆全部重置', () => {
  const s = XinMen.createGame(0);
  XinMen.choose(s, 0);
  const fresh = XinMen.createGame(0);
  assert.strictEqual(fresh.trust, 20);
  assert.strictEqual(fresh.round, 0);
  assert.deepStrictEqual(fresh.mem, {});
  assert.strictEqual(fresh.status, 'playing');
  assert.strictEqual(fresh.stage, 0);
});

console.log('\n第 2 关 · 好奇的守门人（start 25, need 70, 8 轮）');

// 路径 6：好结局 —— 开场① + 追问① 两次：25+20+24+24 = 93 ≥ 70
// （注：25+20+24 = 69，离 70 差 1，须再讲一次摸鱼细节才能开门；追问可重复选）
check('好结局路径：开场①+追问①×2 达标开门（69 → 93）', () => {
  const s = XinMen.createGame(1);
  assert.strictEqual(s.trust, 25);
  let ev = XinMen.choose(s, 0); // 开场① +20, 记 fish
  assert.strictEqual(ev.trust, 45);
  assert.ok(s.mem.fish, '应记住 fish');
  ev = XinMen.choose(s, 0); // 追问① +24（有 fish 记忆）
  assert.strictEqual(ev.delta, 24);
  assert.strictEqual(ev.trust, 69);
  assert.strictEqual(ev.status, 'playing');
  ev = XinMen.choose(s, 0); // 追问① 再讲一次 +24
  assert.strictEqual(ev.trust, 93);
  assert.strictEqual(ev.status, 'won');
});

// 路径 7：庙线好结局 —— 开场③ + 追问③ 两次：25+16+22+22 = 85
check('庙线好结局：开场③+追问③×2 达标开门', () => {
  const s = XinMen.createGame(1);
  XinMen.choose(s, 2); // 开场③ +16, 记 temple → 41
  assert.strictEqual(s.trust, 41);
  let ev = XinMen.choose(s, 2); // 追问③ +22（有 temple 记忆）
  assert.strictEqual(ev.trust, 63);
  ev = XinMen.choose(s, 2);
  assert.strictEqual(ev.trust, 85);
  assert.strictEqual(ev.status, 'won');
});

// 路径 8：矛盾 —— 开场① 后追问② 吃 -18
check('矛盾路径：开场①后追问② 吃 -18（45 → 27）', () => {
  const s = XinMen.createGame(1);
  XinMen.choose(s, 0);
  const ev = XinMen.choose(s, 1); // 追问② contraMem fish
  assert.strictEqual(ev.flag, 'contradiction');
  assert.strictEqual(ev.delta, -18);
  assert.strictEqual(ev.trust, 27);
});

// 路径 9：缺记忆 —— 开场③（temple）后追问①（需 fish）应为 -6
check('缺记忆路径：无 fish 时追问① 收益变 -6', () => {
  const s = XinMen.createGame(1);
  XinMen.choose(s, 2); // 开场③ → 41, 记 temple
  const ev = XinMen.choose(s, 0); // 追问① needMem fish，缺记忆
  assert.strictEqual(ev.flag, 'needmem_fail');
  assert.strictEqual(ev.delta, -6);
  assert.strictEqual(ev.trust, 35);
});

console.log('\n第 3 关 · 重情的守门人（start 30, need 70, 8 轮）');

// 路径 10：好结局 —— 开场① + 追问①：30+24+26 = 80 ≥ 70
check('好结局路径：开场①+追问① 达标开门（54 → 80）', () => {
  const s = XinMen.createGame(2);
  assert.strictEqual(s.trust, 30);
  let ev = XinMen.choose(s, 0); // 开场① +24, 记 master
  assert.strictEqual(ev.trust, 54);
  assert.ok(s.mem.master, '应记住 master');
  ev = XinMen.choose(s, 0); // 追问① +26（有 master 记忆）
  assert.strictEqual(ev.delta, 26);
  assert.strictEqual(ev.trust, 80);
  assert.strictEqual(ev.status, 'won');
  assert.strictEqual(ev.round, 2);
});

// 路径 11：矛盾 —— 开场① 后追问② 吃 -16
check('矛盾路径：开场①后追问② 吃 -16（54 → 38）', () => {
  const s = XinMen.createGame(2);
  XinMen.choose(s, 0);
  const ev = XinMen.choose(s, 1); // 追问② contraMem master
  assert.strictEqual(ev.flag, 'contradiction');
  assert.strictEqual(ev.delta, -16);
  assert.strictEqual(ev.trust, 38);
});

// 路径 12：缺记忆 —— 开场③ 后追问①（需 master）应为 -6
check('缺记忆路径：无 master 时追问① 收益变 -6', () => {
  const s = XinMen.createGame(2);
  XinMen.choose(s, 2); // 开场③ +10 → 40
  const ev = XinMen.choose(s, 0); // 追问① needMem master，缺记忆
  assert.strictEqual(ev.flag, 'needmem_fail');
  assert.strictEqual(ev.delta, -6);
  assert.strictEqual(ev.trust, 34);
});

// 路径 13：三关独立 —— 第 2 关开局记忆清空、信任按 start 重置
check('三关独立：第 2 关开局信任 25、记忆为空', () => {
  const s1 = XinMen.createGame(0);
  XinMen.choose(s1, 0);
  const s2 = XinMen.createGame(1);
  assert.strictEqual(s2.trust, 25);
  assert.deepStrictEqual(s2.mem, {});
  assert.strictEqual(s2.round, 0);
  const s3 = XinMen.createGame(2);
  assert.strictEqual(s3.trust, 30);
  assert.strictEqual(XinMen.LEVELS.length, 3);
});

console.log('\n全部 ' + passed + ' 条路径自测通过。');
