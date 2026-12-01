/*
 * 心门守卫 · 游戏引擎与关卡数据
 * Kiroween 2026 重建版（Frankenstein 类）—— 按重建简报第 2 节规格从零实现。
 *
 * 核心规则（简报已核对，第一天即生效）：
 * - 每关 8 轮内，信任值达到 need 即开门通关；8 轮用完未达标即失败，可重开本关
 * - 两阶段：先选 1 条开场白（stage 0），之后进入追问池（stage 1）
 * - 记忆槽 mem：选过的关键说法会被记住
 * - needMem：带前提记忆的选项若缺记忆，收益改为 -6，并回固定的拆穿台词
 * - contraMem：带矛盾标记的选项若已有对应记忆，触发矛盾惩罚（惩罚值已含在 trust 里）
 * - 每关开始：记忆清空、信任值按该关 start 重置
 *
 * 本文件同时供浏览器（window.XinMen）和 Node 自测（module.exports）使用，
 * 引擎逻辑不依赖 DOM。
 */
(function (global) {
  'use strict';

  // 简报原文：缺记忆时的 NPC 拆穿台词
  var NEEDMEM_FAIL_REPLY = '你说的这些……跟你之前的来历对不上，我听着像现编的';
  var NEEDMEM_FAIL_DELTA = -6;
  // 设计决定（简报未定义，见 .kiro/specs/xinmen-shouwei/design.md）：
  // contraMem 选项在没有对应记忆时不构成矛盾，按「说法不落地」处理，同样 -6。
  var CONTRA_ABSENT_DELTA = -6;

  var MAX_ROUNDS = 8;

  var LEVELS = [
    {
      id: 1,
      name: '多疑的守门人',
      start: 20,
      need: 70,
      intro: '站住。村口的灯已经灭了三天，我凭什么相信你是来修灯的，不是来偷灯油的？',
      hint: '先表明身份，再拿出证据，最后别前后矛盾——你说过的话它都记得。',
      winLine: '……行，我信你了。门开了。等灯修好，村里人都会记你的情。',
      failLine: '说了这么多，我还是不能信你。今晚，这门不开。',
      openings: [
        {
          text: '我是村长派来的修灯人，这是我的腰牌。',
          trust: 22,
          mem: 'id',
          memLabel: '自称村长派来的修灯人（出示腰牌）',
          reply: '腰牌……村长的印是真的。说吧，你打算怎么修这灯？'
        },
        {
          text: '路过而已，借个火。',
          trust: -8,
          mem: 'passer',
          memLabel: '自称只是路过借火',
          reply: '路过？村口这条道三天没人走了。你到底是来干什么的？'
        },
        {
          text: '先开门，天黑了什么都看不见，我害怕。',
          trust: 6,
          mem: 'afraid',
          memLabel: '说自己怕黑',
          reply: '怕黑的人我见得多了。先把来历说清楚，再谈开门。'
        }
      ],
      followups: [
        {
          text: '灯油是我从村长家亲手领的，罐子上有村长的红印。',
          trust: 26,
          needMem: 'id',
          reply: '红印罐子……没错，是从村长家领出来的灯油。你真是他派来的。'
        },
        {
          text: '其实我没见过村长，但我手艺好。',
          trust: -20,
          contraMem: 'id',
          replyContra: '没见过村长？！那腰牌是哪儿来的——你刚才可不是这么说的！',
          replyNoContra: '没见过村长，手艺再好我也得留个心眼。你这来路，还是说不清。'
        },
        {
          text: '你看，灯芯都带来了，新换的。',
          trust: 18,
          reply: '新灯芯，成色不错。是干活的人才会随身带的东西。'
        },
        {
          text: '开门有赏，十文钱。',
          trust: -12,
          reply: '十文钱？守门人的门，是拿钱能买开的吗。越提钱，我越不信你。'
        }
      ]
    }
    // 第 2、3 关数据见简报第 2 节，Day 2 接入（引擎为通用实现，数据填入即可）。
  ];

  function clampTrust(v) {
    if (v < 0) return 0;
    if (v > 100) return 100;
    return v;
  }

  function createGame(levelIndex) {
    var def = LEVELS[levelIndex || 0];
    return {
      def: def,
      trust: def.start,
      round: 0,
      stage: 0, // 0 = 开场白，1 = 追问池
      mem: {}, // memKey -> memLabel
      status: 'playing', // playing | won | failed
      log: [{ who: 'npc', text: def.intro }]
    };
  }

  function availableOptions(state) {
    if (state.status !== 'playing') return [];
    return state.stage === 0 ? state.def.openings : state.def.followups;
  }

  /*
   * 选择一个选项，推进一轮。
   * 返回事件对象 { delta, reply, flag, trust, round, status }
   * flag: 'normal' | 'needmem_fail' | 'contradiction' | 'contra_absent'
   */
  function choose(state, optionIndex) {
    if (state.status !== 'playing') {
      throw new Error('game already finished: ' + state.status);
    }
    var options = availableOptions(state);
    var opt = options[optionIndex];
    if (!opt) throw new Error('invalid option index: ' + optionIndex);

    var delta;
    var reply;
    var flag = 'normal';

    if (opt.needMem && !state.mem[opt.needMem]) {
      delta = NEEDMEM_FAIL_DELTA;
      reply = NEEDMEM_FAIL_REPLY;
      flag = 'needmem_fail';
    } else if (opt.contraMem && state.mem[opt.contraMem]) {
      delta = opt.trust; // 矛盾惩罚值已含在 trust 里（简报规格）
      reply = opt.replyContra;
      flag = 'contradiction';
    } else if (opt.contraMem && !state.mem[opt.contraMem]) {
      delta = CONTRA_ABSENT_DELTA;
      reply = opt.replyNoContra;
      flag = 'contra_absent';
    } else {
      delta = opt.trust;
      reply = opt.reply;
    }

    // 说法落地才记入记忆槽（缺记忆被拆穿时不记）
    if (opt.mem && flag === 'normal') {
      state.mem[opt.mem] = opt.memLabel || opt.mem;
    }

    state.trust = clampTrust(state.trust + delta);
    state.round += 1;
    if (state.stage === 0) state.stage = 1;

    state.log.push({ who: 'player', text: opt.text, delta: delta });
    state.log.push({ who: 'npc', text: reply });

    if (state.trust >= state.def.need) {
      state.status = 'won';
      state.log.push({ who: 'npc', text: state.def.winLine });
    } else if (state.round >= MAX_ROUNDS) {
      state.status = 'failed';
      state.log.push({ who: 'npc', text: state.def.failLine });
    }

    return {
      delta: delta,
      reply: reply,
      flag: flag,
      trust: state.trust,
      round: state.round,
      status: state.status
    };
  }

  var api = {
    LEVELS: LEVELS,
    MAX_ROUNDS: MAX_ROUNDS,
    NEEDMEM_FAIL_REPLY: NEEDMEM_FAIL_REPLY,
    NEEDMEM_FAIL_DELTA: NEEDMEM_FAIL_DELTA,
    createGame: createGame,
    availableOptions: availableOptions,
    choose: choose
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  global.XinMen = api;
})(typeof window !== 'undefined' ? window : globalThis);
