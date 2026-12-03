'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { cors, authorized, rateAllowed, readJson, clientIp } = require('../api/_lib');
const { mockRes } = require('./helpers');

const TOKEN = 'x'.repeat(30);

test('authorized: token benar diterima, salah/pendek ditolak', () => {
  process.env.VELORA_ACCESS_TOKEN = TOKEN;
  assert.equal(authorized({ headers: { authorization: 'Bearer ' + TOKEN } }), true);
  assert.equal(authorized({ headers: { authorization: 'Bearer salah' } }), false);
  assert.equal(authorized({ headers: {} }), false);
  process.env.VELORA_ACCESS_TOKEN = 'pendek';
  assert.equal(authorized({ headers: { authorization: 'Bearer pendek' } }), false);
});

test('cors: default "*" bila allowlist kosong', () => {
  delete process.env.VELORA_ALLOWED_ORIGINS;
  const res = mockRes(); cors(res, { headers: { origin: 'https://a.com' } });
  assert.equal(res.headers['Access-Control-Allow-Origin'], '*');
});

test('cors: allowlist hanya mengizinkan origin terdaftar', () => {
  process.env.VELORA_ALLOWED_ORIGINS = 'https://a.com, https://b.com';
  const ok = mockRes(); cors(ok, { headers: { origin: 'https://b.com' } });
  assert.equal(ok.headers['Access-Control-Allow-Origin'], 'https://b.com');
  const no = mockRes(); cors(no, { headers: { origin: 'https://evil.com' } });
  assert.equal(no.headers['Access-Control-Allow-Origin'], undefined);
  delete process.env.VELORA_ALLOWED_ORIGINS;
});

test('rateAllowed: melewati batas ditolak, key terpisah tidak saling mengganggu', () => {
  const k = 'test-' + Math.random();
  assert.equal(rateAllowed(k, 2), true);
  assert.equal(rateAllowed(k, 2), true);
  assert.equal(rateAllowed(k, 2), false);
  assert.equal(rateAllowed(k + '-lain', 2), true);
});

test('readJson dan clientIp', () => {
  assert.deepEqual(readJson({ body: '{"a":1}' }), { a: 1 });
  assert.equal(readJson({ body: 'bukan json' }), null);
  assert.equal(readJson({ body: undefined }), null);
  assert.equal(clientIp({ headers: { 'x-forwarded-for': '1.2.3.4, 5.6.7.8' } }), '1.2.3.4');
  assert.equal(clientIp({ headers: {} }), 'unknown');
});
