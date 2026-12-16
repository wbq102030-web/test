/* Build a minimal static hosting directory containing only the standalone page. */
'use strict';

const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const source = path.join(root, 'index.html');
const out = path.join(root, 'deploy');

const html = fs.readFileSync(source, 'utf8');
if (!/^<!doctype html>/i.test(html.trim()) || !/<\/html>\s*$/i.test(html)) {
  throw new Error('index.html must be a complete standalone HTML document');
}
if (/(?:src|href)=["'](?:src\/|data\/)/i.test(html)) {
  throw new Error('index.html contains local assets that are not included in the deployment');
}

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'index.html'), html, 'utf8');
console.log(`Built ${path.relative(root, path.join(out, 'index.html'))} (${(Buffer.byteLength(html) / 1024).toFixed(1)} KB)`);
