'use strict';
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
exports.render = function () {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  if (html.includes('const portraitData = {"guardian-m": "data:image/webp;base64,')) return html;
  const names = ['guardian', 'cartographer', 'explorer', 'companion', 'weaver', 'navigator', 'keeper', 'seeker'];
  const portraits = Object.fromEntries(names.map(name => [
    name, 'data:image/webp;base64,' + fs.readFileSync(path.join(root, 'assets', 'wallpapers', name + '.webp')).toString('base64')
  ]));
  if (!html.includes('const portraitData = null;')) throw new Error('Portrait marker missing');
  return html.replace('const portraitData = null;', 'const portraitData = ' + JSON.stringify(portraits) + ';');
};
exports.write = function (directory) {
  const out = path.join(root, directory);
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'index.html'), exports.render(), 'utf8');
  console.log('Built ' + path.join(directory, 'index.html'));
};
