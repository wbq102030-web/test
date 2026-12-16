/* 题库/计分的验收脚本。改完 data/*.js 或 src/score.js 之后必须跑：
     node scripts/simulate.js
   检查四件事：
     1. 结构合法：题数、选项数、卡片 key 拼写
     2. 机会均衡：每张卡在题库里出现 7~8 次（不能有死卡，也不能一家独大）
     3. 随机作答分布：10 张卡的命中率都落在 3%~20%
     4. 可识别性：一个人如果每次都选"属于同一张卡"的选项，必须能测出这张卡
*/
'use strict';

const path = require('path');
const root = path.join(__dirname, '..');

require(path.join(root, 'data/cards.js'));
require(path.join(root, 'data/questions.js'));
require(path.join(root, 'src/score.js'));

const CARDS = globalThis.CARDS;
const QUESTIONS = globalThis.QUESTIONS;
const Score = globalThis.Score;

const MIN_SHARE = 0.03;
const MAX_SHARE = 0.20;
const RUNS = 20000;

let failed = false;
function fail(msg) {
  failed = true;
  console.error('  ✗ ' + msg);
}
function ok(msg) {
  console.log('  ✓ ' + msg);
}

console.log('\n[1] 结构检查');
if (!Array.isArray(CARDS) || CARDS.length !== 10) {
  fail('cards.js 应包含 10 张卡，实际 ' + (CARDS ? CARDS.length : 'undefined'));
} else {
  ok('10 张卡');
}
if (!Array.isArray(QUESTIONS) || QUESTIONS.length !== 25) {
  fail('questions.js 应有 25 题，实际 ' + (QUESTIONS ? QUESTIONS.length : 'undefined'));
} else {
  ok('25 道题');
}

const validKeys = new Set(CARDS.map(c => c.key));
const missingKey = [];
QUESTIONS.forEach((q, qi) => {
  if (!q.options || q.options.length !== 3) {
    missingKey.push(`第 ${qi + 1} 题选项数不是 3`);
    return;
  }
  q.options.forEach((o, oi) => {
    const sk = Object.keys(o.scores || {});
    if (sk.length === 0) missingKey.push(`第 ${qi + 1} 题选项 ${oi + 1} 没有配分`);
    sk.forEach(k => {
      if (!validKeys.has(k)) missingKey.push(`第 ${qi + 1} 题选项 ${oi + 1} 引用了不存在的卡 "${k}"`);
    });
  });
});
if (missingKey.length) {
  missingKey.slice(0, 10).forEach(fail);
  if (missingKey.length > 10) fail(`...共 ${missingKey.length} 处结构问题`);
} else {
  ok('每题 3 个选项，卡片 key 全部有效');
}

const dupNames = new Set();
CARDS.forEach(c => {
  if (!c.name || !c.headline || !c.traits || c.traits.length !== 3) {
    fail(`卡片 ${c.key} 缺少 name/headline/3 条 traits`);
  }
  if (dupNames.has(c.key)) fail(`卡片 key 重复: ${c.key}`);
  dupNames.add(c.key);
  const b = Score.card(c.best);
  const w = Score.card(c.worst);
  if (!b) fail(`卡片 ${c.key} 的 best 指向不存在的卡 "${c.best}"`);
  if (!w) fail(`卡片 ${c.key} 的 worst 指向不存在的卡 "${c.worst}"`);
});
if (!failed) ok('卡片文案字段与 best/worst 指向都合法');

console.log('\n[2] 机会均衡（每张卡在题库里出现的次数）');
const opp = Score.opportunityMap(QUESTIONS); // 权重和，每出现一次 = 2 分
const counts = {};
Object.keys(opp).forEach(k => { counts[k] = opp[k] / 2; });
CARDS.forEach(c => {
  const n = counts[c.key] || 0;
  const line = `  ${c.emoji} ${c.name}(${c.key}) 出现 ${n} 次`;
  if (n < 7 || n > 8) {
    fail(line + `  ← 超出 7~8 的区间`);
  } else {
    console.log('  ✓' + line);
  }
});
const totalSlots = Object.values(counts).reduce((a, b) => a + b, 0);
if (totalSlots !== 75) fail(`选项配分总数应为 75（25 题 × 3 选项），实际 ${totalSlots}`);

console.log('\n[3] 随机作答分布（' + RUNS + ' 次，每张卡命中率须在 3%~20%）');
const hits = {};
CARDS.forEach(c => { hits[c.key] = 0; });
let fitSum = 0, fitMin = 100, fitMax = 0;
for (let i = 0; i < RUNS; i++) {
  const answers = QUESTIONS.map(q => Math.floor(Math.random() * q.options.length));
  const r = Score.compute(answers, QUESTIONS);
  hits[r.primary]++;
  fitSum += r.fit;
  if (r.fit < fitMin) fitMin = r.fit;
  if (r.fit > fitMax) fitMax = r.fit;
}
CARDS.forEach(c => {
  const share = hits[c.key] / RUNS;
  const pct = (share * 100).toFixed(1) + '%';
  if (share < MIN_SHARE || share > MAX_SHARE) {
    fail(`${c.emoji} ${c.name} 命中率 ${pct} ← 超出 3%~20%`);
  } else {
    console.log(`  ✓ ${c.emoji} ${c.name} ${pct}`);
  }
});
if (fitMin < 72 || fitMax > 99) fail(`匹配度应落在 72~99，实际 ${fitMin}~${fitMax}`);
console.log(`  匹配度区间 ${fitMin}~${fitMax}，平均 ${(fitSum / RUNS).toFixed(1)}`);

console.log('\n[4] 可识别性（每次都选"属于同一张卡"的选项，必须测出这张卡）');
CARDS.forEach(c => {
  const answers = QUESTIONS.map(q => {
    const i = q.options.findIndex(o => (o.scores || {})[c.key]);
    return i >= 0 ? i : 0;
  });
  const r = Score.compute(answers, QUESTIONS);
  if (r.primary !== c.key) {
    fail(`${c.emoji} ${c.name} 无法被定向测出（实际测出 ${r.primary}）`);
  } else {
    console.log(`  ✓ ${c.emoji} ${c.name} → 匹配度 ${r.fit}${r.secondary ? '，副属性 ' + r.secondary : ''}`);
  }
});

console.log('');
if (failed) {
  console.error('题库验收未通过，先把上面的 ✗ 修掉。');
  process.exit(1);
}
console.log('题库验收全部通过 ✅');
