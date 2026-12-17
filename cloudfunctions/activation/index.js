'use strict';

const http = require('node:http');
const crypto = require('node:crypto');
const cloudbase = require('@cloudbase/node-sdk');

const PORT = 9000;
const app = cloudbase.init({ env: cloudbase.SYMBOL_CURRENT_ENV });
const db = app.rdb();

function json(res, status, body) {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'access-control-allow-origin': process.env.ALLOWED_ORIGIN || 'null',
    'access-control-allow-methods': 'POST, OPTIONS',
    'access-control-allow-headers': 'content-type, authorization'
  });
  res.end(JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', chunk => {
      raw += chunk;
      if (raw.length > 16384) reject(new Error('请求内容过大'));
    });
    req.on('end', () => {
      try { resolve(JSON.parse(raw || '{}')); }
      catch (_) { reject(new Error('请求格式无效')); }
    });
    req.on('error', reject);
  });
}

function normalize(code) {
  return String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}

function hashCode(code) {
  const secret = process.env.CODE_PEPPER;
  if (!secret || secret.length < 32) throw new Error('服务端 CODE_PEPPER 未正确配置');
  return crypto.createHmac('sha256', secret).update(normalize(code)).digest('hex');
}

function makeCode() {
  const raw = crypto.randomBytes(12).toString('hex').toUpperCase();
  return `HA-${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}-${raw.slice(12, 16)}-${raw.slice(16)}`;
}

function safeEqual(a, b) {
  const left = Buffer.from(String(a || ''));
  const right = Buffer.from(String(b || ''));
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

async function activate(req, res) {
  const { code } = await readBody(req);
  if (normalize(code).length < 20) return json(res, 400, { ok: false, message: '解锁码格式无效' });
  const codeHash = hashCode(code);
  const { data, error } = await db.from('activation_codes')
    .update({ status: 'redeemed', redeemed_at: new Date().toISOString() })
    .eq('code_hash', codeHash)
    .eq('status', 'unused')
    .select('code_hash')
    .maybeSingle();
  if (error) throw error;
  if (!data) return json(res, 401, { ok: false, message: '解锁码无效、已使用或已撤销' });
  return json(res, 200, { ok: true });
}

async function issue(req, res) {
  const auth = req.headers.authorization || '';
  const supplied = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (!process.env.ADMIN_TOKEN || !safeEqual(supplied, process.env.ADMIN_TOKEN)) {
    return json(res, 401, { ok: false, message: '未授权' });
  }
  const body = await readBody(req);
  const count = Number(body.count || 1);
  const orderId = String(body.orderId || '').trim();
  if (!orderId || orderId.length > 128 || !Number.isInteger(count) || count < 1 || count > 100) {
    return json(res, 400, { ok: false, message: '请提供有效 orderId，count 需为 1 到 100' });
  }

  const codes = Array.from({ length: count }, makeCode);
  const rows = codes.map(code => ({ code_hash: hashCode(code), order_id: orderId, status: 'unused' }));
  const { error } = await db.from('activation_codes').insert(rows);
  if (error) {
    if (error.code === '23505') return json(res, 409, { ok: false, message: '订单号已发过卡，请勿重复发码' });
    throw error;
  }
  return json(res, 201, { ok: true, orderId, codes });
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return json(res, 204, {});
  if (req.method !== 'POST') return json(res, 405, { ok: false, message: '仅支持 POST' });
  try {
    if (req.url === '/activate') return await activate(req, res);
    if (req.url === '/admin/codes') return await issue(req, res);
    return json(res, 404, { ok: false, message: '接口不存在' });
  } catch (error) {
    console.error('activation API error:', error.message);
    return json(res, 500, { ok: false, message: '服务暂时不可用' });
  }
});

server.listen(PORT, '0.0.0.0');
