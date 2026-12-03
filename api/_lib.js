'use strict';
const crypto = require('node:crypto');

// CORS: allowlist kosong mempertahankan perilaku lama. Jika allowlist aktif,
// origin yang tidak terdaftar harus ditolak oleh handler, bukan hanya tanpa header CORS.
function cors(res, req) {
  const allowed = (process.env.VELORA_ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Cache-Control', 'no-store');

  if (allowed.length === 0) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    return true;
  }

  res.setHeader('Vary', 'Origin');
  const origin = (req && req.headers && req.headers.origin) || '';
  // Permintaan server-to-server biasanya tidak memiliki Origin; izinkan.
  if (!origin) return true;
  if (!allowed.includes(origin)) return false;
  res.setHeader('Access-Control-Allow-Origin', origin);
  return true;
}
function send(res, status, data) {
  res.status(status).json(data);
}
function authorized(req) {
  const token = process.env.VELORA_ACCESS_TOKEN || '';
  if (token.length < 24) return false;
  const h = (req.headers && req.headers.authorization) || '';
  const supplied = h.startsWith('Bearer ') ? h.slice(7) : '';
  const a = Buffer.from(supplied), b = Buffer.from(token);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
// Best-effort limiter (serverless = memori tidak dibagi antar instance; token tetap pelindung utama).
const hits = new Map();
function rateAllowed(key, limit) {
  const now = Date.now();
  if (hits.size > 1000) {
    for (const [k, v] of hits) if (now - v.start >= 60000) hits.delete(k);
  }
  const r = hits.get(key) || { start: now, count: 0 };
  if (now - r.start >= 60000) { r.start = now; r.count = 0; }
  r.count += 1; hits.set(key, r);
  return r.count <= limit;
}
function requestLimit(value, fallback) {
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? Math.min(parsed, 1000) : fallback;
}
function clientIp(req) {
  return String((req.headers && req.headers['x-forwarded-for']) || '').split(',')[0].trim() || 'unknown';
}
function readJson(req) {
  let input = req.body;
  if (typeof input === 'string') { try { input = JSON.parse(input); } catch { input = null; } }
  return input && typeof input === 'object' ? input : null;
}
module.exports = { cors, send, authorized, rateAllowed, requestLimit, clientIp, readJson };
