'use strict';
const crypto = require('node:crypto');

// CORS: jika VELORA_ALLOWED_ORIGINS diisi (pisahkan dengan koma), hanya origin itu yang diizinkan.
// Jika kosong, perilaku lama dipertahankan ('*') agar aplikasi Android yang ada tidak putus.
function cors(res, req) {
  const allowed = (process.env.VELORA_ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (allowed.length === 0) {
    res.setHeader('Access-Control-Allow-Origin', '*');
  } else {
    const origin = (req && req.headers && req.headers.origin) || '';
    res.setHeader('Vary', 'Origin');
    if (allowed.includes(origin)) res.setHeader('Access-Control-Allow-Origin', origin);
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Cache-Control', 'no-store');
}
function send(res, status, data) {
  res.status(status).json(data);
}
function authorized(req) {
  const token = process.env.VELORA_ACCESS_TOKEN || '';
  if (token.length < 24) return false;
  const h = req.headers.authorization || '';
  const supplied = h.startsWith('Bearer ') ? h.slice(7) : '';
  const a = Buffer.from(supplied), b = Buffer.from(token);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
// Best-effort limiter (serverless = memori tidak dibagi antar instance; token tetap pelindung utama).
// Gunakan key berawalan (mis. 'orc:' + ip) agar tiap endpoint punya hitungan sendiri.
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
function clientIp(req) {
  return String((req.headers && req.headers['x-forwarded-for']) || '').split(',')[0].trim() || 'unknown';
}
function readJson(req) {
  let input = req.body;
  if (typeof input === 'string') { try { input = JSON.parse(input); } catch { input = null; } }
  return input && typeof input === 'object' ? input : null;
}
module.exports = { cors, send, authorized, rateAllowed, clientIp, readJson };
