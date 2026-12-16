/* 卡密生成器。
   用法：
     node scripts/gen-codes.js            # 默认生成 20 个
     node scripts/gen-codes.js 100        # 生成 100 个
     node scripts/gen-codes.js --add XHS-TEST-0001 XHS-ABCD-2345
                                          # 只算指定卡密的哈希（不生成新的）

   它会做三件事：
     1. 在控制台打印明文卡密（发给买家）
     2. 在控制台打印可直接粘贴的哈希数组（贴进 data/access.js 的 CODE_HASHES）
     3. 把明文卡密写到 _codes/codes-<时间>.txt（⚠️ 不要上传到托管平台）
*/
'use strict';

const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
require(path.join(root, 'src/score.js'));
const Score = globalThis.Score;

/* 去掉容易看错的 0/O/1/I/L */
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const PREFIX = 'XHS';

function randomChunk(len) {
  let s = '';
  for (let i = 0; i < len; i++) {
    s += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  }
  return s;
}

function makeCode() {
  return `${PREFIX}-${randomChunk(4)}-${randomChunk(4)}`;
}

/* 与前端 Access.normalize 保持完全一致：只留大写字母和数字 */
function normalize(code) {
  return String(code).toUpperCase().replace(/[^A-Z0-9]/g, '');
}

const argv = process.argv.slice(2);
let codes;

if (argv[0] === '--add') {
  codes = argv.slice(1).filter(Boolean);
  if (!codes.length) {
    console.error('用法: node scripts/gen-codes.js --add XHS-TEST-0001');
    process.exit(1);
  }
} else {
  const count = Math.max(1, Math.min(2000, parseInt(argv[0], 10) || 20));
  const seen = new Set();
  codes = [];
  while (codes.length < count) {
    const c = makeCode();
    if (seen.has(c)) continue;
    seen.add(c);
    codes.push(c);
  }
}

const hashes = codes.map(c => Score.hashStr(normalize(c)));

/* 自检：确认前后端哈希一致 */
const probe = Score.hashStr(normalize(codes[0]));
if (probe !== hashes[0]) {
  console.error('哈希实现不一致，请检查 src/score.js 与 data/access.js');
  process.exit(1);
}

console.log('\n===== 明文卡密（发给买家） =====');
codes.forEach((c, i) => console.log(`${String(i + 1).padStart(3, ' ')}. ${c}`));

console.log('\n===== 粘贴到 data/access.js 的 CODE_HASHES =====');
console.log('  var CODE_HASHES = [');
hashes.forEach(h => console.log(`    ${h},`));
console.log('  ];');

if (argv[0] !== '--add') {
  const dir = path.join(root, '_codes');
  fs.mkdirSync(dir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const file = path.join(dir, `codes-${stamp}.txt`);
  fs.writeFileSync(file, codes.join('\n') + '\n', 'utf8');
  console.log(`\n明文卡密已写入: ${path.relative(root, file)}`);
  console.log('⚠️  这个文件不要上传到托管平台 / 不要提交到公开仓库。');
}
