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

console.log('\n全部 ' + passed + ' 条路径自测通过。');
