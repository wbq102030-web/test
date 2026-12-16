/* 零依赖本地预览服务器。
     node scripts/serve.js [端口]        # 默认 8090

   启动后：
     http://127.0.0.1:8090/             ← 本机打开
     http://<局域网IP>:8090/            ← 手机连同一个 WiFi 就能打开（真机测试用）

   安全：_codes/ 和 scripts/ 一律 403，避免你在局域网里把卡密和发码器暴露出去。
*/
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const root = path.join(__dirname, '..');
const port = parseInt(process.argv[2], 10) || 8090;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8'
};

/* 不给外人看的目录 */
const BLOCKED = ['_codes', 'scripts', '.git'];

function send(res, code, body, type) {
  res.writeHead(code, { 'Content-Type': type || 'text/plain; charset=utf-8' });
  res.end(body);
}

const server = http.createServer((req, res) => {
  let rel;
  try {
    rel = decodeURIComponent(req.url.split('?')[0]);
  } catch (e) {
    return send(res, 400, 'bad request');
  }
  if (rel === '/') rel = '/index.html';

  const first = rel.split('/').filter(Boolean)[0] || '';
  if (BLOCKED.indexOf(first) !== -1) {
    return send(res, 403, '403 禁止访问：' + first);
  }

  const filePath = path.join(root, rel);
  /* 防止 ../ 跳出项目目录 */
  if (filePath !== root && !filePath.startsWith(root + path.sep)) {
    return send(res, 403, '403');
  }

  fs.stat(filePath, (err, st) => {
    if (err || !st.isFile()) {
      return send(res, 404, '404 找不到文件：' + rel);
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': 'no-store'
    });
    fs.createReadStream(filePath).pipe(res);
  });
});

function lanIps() {
  const out = [];
  const ifaces = os.networkInterfaces();
  Object.keys(ifaces).forEach(name => {
    (ifaces[name] || []).forEach(ni => {
      if (ni.family === 'IPv4' && !ni.internal) out.push(ni.address);
    });
  });
  return out;
}

server.listen(port, '0.0.0.0', () => {
  console.log(`\n本地预览已启动`);
  console.log(`  本机：  http://127.0.0.1:${port}/`);
  lanIps().forEach(ip => console.log(`  手机：  http://${ip}:${port}/   (需连同一个 WiFi)`));
  console.log(`\n  /_codes 和 /scripts 已屏蔽，不会暴露卡密与发码器`);
  console.log(`  按 Ctrl+C 停止\n`);
});
