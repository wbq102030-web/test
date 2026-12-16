/* Build the standalone HTML page into deploy-single/index.html. */
'use strict';

const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const source = path.join(root, 'index.html');
const outDir = path.join(root, 'deploy-single');
const target = path.join(outDir, 'index.html');

const html = fs.readFileSync(source, 'utf8');
if (!/^<!doctype html>/i.test(html.trim())) throw new Error('index.html must be a complete HTML document');
if (!/<html[\s>]/i.test(html) || !/<\/html>\s*$/i.test(html)) throw new Error('index.html is incomplete');
if (/(?:src|href)=["'](?:src\/|data\/)/i.test(html)) throw new Error('Standalone page contains legacy local asset references');
if (!/<style[\s>]/i.test(html) || !/<script[\s>]/i.test(html)) throw new Error('Standalone page must include inline CSS and JavaScript');

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(target, html, 'utf8');
console.log(`Built ${path.relative(root, target)} (${(Buffer.byteLength(html) / 1024).toFixed(1)} KB)`);
