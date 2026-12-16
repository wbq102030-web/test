/* 端到端冒烟测试：用真实 HTML 的 id/class 搭最小 DOM，模拟用户走完整条路径：
   输卡密 → 开始 → 连答 25 题 → 出结果 → 重测。

     node scripts/smoke-dom.js            # 测多文件版（index.html）
     node scripts/smoke-dom.js --single   # 测单文件版（deploy-single/index.html）
*/
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { buildDom, installGlobals } = require('./lib/dom-shim');

const root = path.join(__dirname, '..');
const MODE = process.argv.includes('--single') ? 'single' : 'multi';
const htmlRel = MODE === 'single' ? 'deploy-single/index.html' : 'index.html';
const htmlAbs = path.join(root, htmlRel);

if (!fs.existsSync(htmlAbs)) {
  console.error(`找不到 ${htmlRel}` + (MODE === 'single' ? '，先跑 node scripts/build-single.js' : ''));
  process.exit(1);
}
const html = fs.readFileSync(htmlAbs, 'utf8');

/* 找一个真实存在的卡密用于测试：优先 TEST_CODE 环境变量，
   其次读 _codes/ 里最新的明文卡密文件，都没有就退回演示码。 */
function resolveTestCode() {
  if (process.env.TEST_CODE) return process.env.TEST_CODE.trim();
  const dir = path.join(root, '_codes');
  try {
    if (fs.existsSync(dir)) {
      const files = fs.readdirSync(dir).filter(f => f.endsWith('.txt')).sort();
      if (files.length) {
        const code = fs.readFileSync(path.join(dir, files[files.length - 1]), 'utf8')
          .split(/\r?\n/).map(s => s.trim()).filter(Boolean)[0];
        if (code) return code;
      }
    }
  } catch (e) { /* 忽略，退回演示码 */ }
  return 'XHS-TEST-0001';
}
const TEST_CODE = resolveTestCode();

/* 把半角字母数字转成全角，用来验证输入归一化 */
function toFullWidth(s) {
  return String(s).replace(/[A-Za-z0-9-]/g, ch =>
    ch === '-' ? '\u2010' : String.fromCharCode(ch.charCodeAt(0) + 0xfee0));
}

/* ---------------- 建 DOM + 装全局变量 ---------------- */
const dom = buildDom(html);
installGlobals(dom.document);
const ids = dom.ids;
const byClass = dom.byClass;

/* --url 模式：模拟"带专属链接打开"，验证不打字也能解锁 */
const URL_MODE = process.argv.includes('--url');
if (URL_MODE) {
  globalThis.location.search = '?c=' + encodeURIComponent(TEST_CODE);
}

/* ---------------- 加载页面脚本 ---------------- */
let inlineCount = 0;
if (MODE === 'single') {
  const scriptRe = /<script>([\s\S]*?)<\/script>/g;
  let m;
  while ((m = scriptRe.exec(html))) {
    inlineCount++;
    vm.runInThisContext(m[1], { filename: 'inline-' + inlineCount + '.js' });
  }
} else {
  require(path.join(root, 'data/cards.js'));
  require(path.join(root, 'data/questions.js'));
  require(path.join(root, 'src/score.js'));
  require(path.join(root, 'data/access.js'));
  require(path.join(root, 'src/share-card.js'));
  require(path.join(root, 'src/app.js'));
}

/* ---------------- 断言 ---------------- */
let failed = 0;
function check(cond, msg) {
  if (cond) {
    console.log('  ✓ ' + msg);
  } else {
    failed++;
    console.error('  ✗ ' + msg);
  }
}

const $ = id => {
  const el = ids[id];
  if (!el) throw new Error(htmlRel + ' 里缺少 id="' + id + '"');
  return el;
};

const sleep = ms => new Promise(r => setTimeout(r, ms));

/* 专属链接模式：只需验证"打开即解锁" */
if (URL_MODE) {
  console.log(`\n[冒烟:url] ${htmlRel} · 专属链接自动解锁`);
  check($('btn-start').disabled === false, '带 ?c= 打开时自动解锁，不用打字');
  check($('lock-msg').textContent.indexOf('专属链接') >= 0,
    '提示文案：' + $('lock-msg').textContent);
  check(/构建 v[\d.]+ · 卡密 \d+ 个/.test($('build-info').textContent),
    '页脚构建信息：' + $('build-info').textContent);
  console.log('');
  if (failed) {
    console.error(`专属链接解锁测试未通过：${failed} 项失败`);
    process.exit(1);
  }
  console.log('专属链接解锁通过 ✅');
  process.exit(0);
}

(async function run() {
  console.log(`\n[冒烟:${MODE}] ${htmlRel}`);

  if (MODE === 'single') {
    check(inlineCount === 6, `内联脚本数量为 6（实际 ${inlineCount}）`);
    check(!/href="src\/|src="src\/|src="data\//.test(html), '没有残留的本地文件引用');
  }

  check(!!(byClass.screen && byClass.screen.length === 4), '有 4 个 .screen 屏');
  check(typeof globalThis.ShareCard.render === 'function',
    'share-card 已加载（canvas 实际绘制需在浏览器里验）');

  /* 卡密闸门 */
  check($('screen-cover').classList.contains('is-active'), '初始停在封面');
  check($('btn-start').disabled === true, '未解锁时「开始测试」是禁用的');
  check(/构建 v[\d.]+ · 卡密 \d+ 个/.test($('build-info').textContent),
    '页脚构建信息已显示：' + $('build-info').textContent);

  $('code-input').value = 'XHS-WRONG-0000';
  $('btn-unlock').click();
  check($('btn-start').disabled === true, '错误卡密不解锁');
  check($('lock-msg').textContent.indexOf('不正确') >= 0, '错误卡密有提示');

  $('code-input').value = 'XHS-TEST-0001';
  $('btn-unlock').click();
  check($('btn-start').disabled === true, '旧演示码不解锁');
  check($('lock-msg').textContent.indexOf('已停用') >= 0,
    '旧演示码提示明确：' + $('lock-msg').textContent);

  $('code-input').value = 'XHS-12';
  $('btn-unlock').click();
  check($('lock-msg').textContent.indexOf('只识别到') >= 0,
    '过短输入提示位数：' + $('lock-msg').textContent);

  /* 正确卡密：全角 + 小写 + 多余空格，一次验证 normalize 的全部容错 */
  $('code-input').value = ' ' + toFullWidth(TEST_CODE).toLowerCase() + ' ';
  $('btn-unlock').click();
  check($('btn-start').disabled === false,
    '正确卡密解锁成功（' + TEST_CODE + ' 的全角小写形式，容错通过）'
    + ($('btn-start').disabled ? ' ← 该卡密不在 CODE_HASHES 里，先跑 node scripts/gen-codes.js' : ''));

  /* 答题 */
  $('btn-start').click();
  check($('screen-quiz').classList.contains('is-active'), '进入答题屏');
  check($('q-counter').textContent === '第 1 / 25 题', '题号显示正确：' + $('q-counter').textContent);

  const optButtons = () => $('q-options').querySelectorAll('.option');
  check(optButtons().length === 3, '第 1 题渲染出 3 个选项');

  for (let i = 0; i < 25; i++) {
    const btns = optButtons();
    if (btns.length !== 3) {
      check(false, `第 ${i + 1} 题选项数异常：${btns.length}`);
      break;
    }
    btns[0].click();
    await sleep(210);
  }

  await sleep(1500);
  check($('screen-result').classList.contains('is-active'), '答完 25 题后进入结果屏');
  check(!!$('r-name').textContent, '结果页有人格名：' + $('r-name').textContent);
  check(/^匹配度 \d+%$/.test($('r-fit').textContent), '匹配度格式正确：' + $('r-fit').textContent);
  check($('r-traits').children.length === 3, '渲染了 3 条特质');
  check($('r-best').textContent.length > 2, '最合拍已填充：' + $('r-best').textContent);
  check($('r-worst').textContent.length > 2, '最不来电已填充：' + $('r-worst').textContent);
  check($('r-headline').textContent.length > 0, '一句话人设已填充：' + $('r-headline').textContent);
  check($('r-emoji').textContent.length > 0, 'emoji 已填充：' + $('r-emoji').textContent);

  /* 重测 */
  $('btn-again').click();
  check($('screen-quiz').classList.contains('is-active'), '「再测一次」回到答题屏');
  check($('q-counter').textContent === '第 1 / 25 题', '重测时进度归零');

  console.log('');
  if (failed) {
    console.error(`冒烟测试未通过：${failed} 项失败`);
    process.exit(1);
  }
  console.log(`冒烟测试全部通过 ✅ (${MODE})`);
})();
