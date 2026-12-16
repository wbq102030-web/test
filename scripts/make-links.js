/* 把卡密批量转成专属链接（推荐给买家发链接，而不是让他手打码）。
     node scripts/make-links.js <站点地址> [卡密文件]

   例：
     node scripts/make-links.js https://xxx.tcloudbaseapp.com/bobolink/ 
   不传卡密文件时，自动用 _codes/ 里最新的那一份。

   输出：_codes/links-<时间>.txt —— 一行一个「卡密 → 链接」，直接复制发给买家。
*/
'use strict';

const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const DEFAULT_BASE = 'https://prominent-bobolink-d0cbm5ffd8601-1554432190.tcloudbaseapp.com/bobolink/';

const argv = process.argv.slice(2);
let base = argv[0] || DEFAULT_BASE;
let file = argv[1];

if (!/^https?:\/\//.test(base)) {
  console.error('第一个参数必须是站点地址，例如：');
  console.error('  node scripts/make-links.js https://xxx.tcloudbaseapp.com/bobolink/');
  process.exit(1);
}
/* 统一成以 / 结尾再加 ?c=，避免出现 //?c= 或 bobolink?c= 这种半截路径 */
if (!base.endsWith('/')) base += '/';
const sep = base.indexOf('?') >= 0 ? '&' : '?';

if (!file) {
  const dir = path.join(root, '_codes');
  const files = fs.existsSync(dir)
    ? fs.readdirSync(dir).filter(f => /^codes-.*\.txt$/.test(f)).sort()
    : [];
  if (!files.length) {
    console.error('找不到卡密文件，先跑 node scripts/gen-codes.js 20');
    process.exit(1);
  }
  file = path.join(dir, files[files.length - 1]);
}

if (!fs.existsSync(file)) {
  console.error('卡密文件不存在：' + file);
  process.exit(1);
}

const codes = fs.readFileSync(file, 'utf8')
  .split(/\r?\n/)
  .map(s => s.trim())
  .filter(Boolean);

if (!codes.length) {
  console.error('卡密文件里没有内容：' + file);
  process.exit(1);
}

const lines = codes.map((c, i) =>
  `${String(i + 1).padStart(3, ' ')}. ${c}\n     ${base}${sep}c=${encodeURIComponent(c)}`);

console.log(`\n站点：${base}`);
console.log(`卡密：${codes.length} 个（来自 ${path.relative(root, file)}）\n`);
console.log(lines.join('\n'));

const outDir = path.join(root, '_codes');
fs.mkdirSync(outDir, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
const out = path.join(outDir, `links-${stamp}.txt`);
fs.writeFileSync(out, lines.join('\n\n') + '\n', 'utf8');

console.log(`\n已写入：${path.relative(root, out)}`);
console.log('发给买家时一条链接对应一个卡密，点开即解锁，不用他打字。');
console.log('⚠️ 这个文件同 _codes/ 里的卡密一样敏感，不要上传到托管平台。');
