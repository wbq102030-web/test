'use strict';

const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
if (!/<meta name="heart-archive-api" content="[^"]*">/.test(html)) {
  throw new Error('index.html 缺少 heart-archive-api 配置项');
}
const dist = path.join(root, 'dist');
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });
fs.copyFileSync(path.join(root, 'index.html'), path.join(dist, 'index.html'));
console.log('CloudBase 静态站点构建完成：dist/index.html');
