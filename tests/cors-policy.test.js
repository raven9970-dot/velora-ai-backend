'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { cors, requestLimit } = require('../api/_lib');
const { mockRes } = require('./helpers');

test('CORS allowlist: origin terdaftar diterima, origin lain ditolak', () => {
  process.env.VELORA_ALLOWED_ORIGINS = 'https://app.example, https://admin.example';
  const allowed = mockRes();
  assert.equal(cors(allowed, { headers: { origin: 'https://app.example' } }), true);
  assert.equal(allowed.headers['Access-Control-Allow-Origin'], 'https://app.example');
  const denied = mockRes();
  assert.equal(cors(denied, { headers: { origin: 'https://evil.example' } }), false);
  assert.equal(denied.headers['Access-Control-Allow-Origin'], undefined);
  const server = mockRes();
  assert.equal(cors(server, { headers: {} }), true);
  delete process.env.VELORA_ALLOWED_ORIGINS;
});

test('CORS allowlist kosong mempertahankan wildcard', () => {
  delete process.env.VELORA_ALLOWED_ORIGINS;
  const res = mockRes();
  assert.equal(cors(res, { headers: { origin: 'https://any.example' } }), true);
  assert.equal(res.headers['Access-Control-Allow-Origin'], '*');
});

test('requestLimit memakai fallback untuk nilai kosong/tidak valid dan membatasi nilai ekstrem', () => {
  assert.equal(requestLimit(undefined, 6), 6);
  assert.equal(requestLimit('invalid', 6), 6);
  assert.equal(requestLimit('0', 6), 6);
  assert.equal(requestLimit('8', 6), 8);
  assert.equal(requestLimit('999999999', 6), 1000);
});
