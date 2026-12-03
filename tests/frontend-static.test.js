'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '../public/index.html'), 'utf8');

test('script inline index.html valid secara sintaks', () => {
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  assert.ok(scripts.length >= 1);
  for (const s of scripts) assert.doesNotThrow(() => new vm.Script(s));
});

test('payload sync memakai stateForCloud (apiKey tidak terkirim)', () => {
  assert.ok(html.includes('payload: stateForCloud()'));
  assert.ok(!/payload:\s*state\s*\n/.test(html));
  assert.ok(html.includes('delete copy.cloud.apiKey'));
});

test('workspace default tidak lagi "toko-utama" untuk pengguna baru', () => {
  assert.ok(html.includes('newWorkspaceId()'));
  assert.ok(!html.includes('|| "toko-utama"'));
});

test('UI memanggil /api/ai/orchestrator dan file fungsinya ada', () => {
  assert.ok(html.includes('/api/ai/orchestrator'));
  assert.ok(fs.existsSync(path.join(__dirname, '../api/ai/orchestrator.js')));
});

test('orkestrator: pemberitahuan privasi dan persetujuan pengguna ada', () => {
  assert.ok(html.includes('pemberitahuan privasi'));
  assert.ok(html.includes('5.500 karakter'));
  assert.ok(html.includes('id="orcPrivacyAck"'));
  assert.ok(html.includes('privacyAck.checked'));
  assert.ok(html.includes('velora_orc_privacy_v1'));
});

test('tidak ada kode browser di dalam folder api/', () => {
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
  for (const f of walk(path.join(__dirname, '../api'))) {
    const src = fs.readFileSync(f, 'utf8');
    assert.ok(!/\bdocument\.|\bwindow\./.test(src), f + ' memakai API browser');
  }
});
