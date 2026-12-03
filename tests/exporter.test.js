'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function loadExporter() {
  const captured = [];
  class FakeBlob { constructor(parts, opts) { this.text = parts.join(''); this.type = opts && opts.type; captured.push(this); } }
  const sandbox = {
    window: {}, Blob: FakeBlob, setTimeout: () => 0, Date,
    URL: { createObjectURL: () => 'blob:x', revokeObjectURL: () => {} },
    document: { createElement: () => ({ click() {}, remove() {} }), body: { appendChild() {} } }
  };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../public/velora-exporter.js'), 'utf8'), sandbox);
  return { ex: sandbox.window.VeloraExternalExporter, captured };
}

test('neutral: formula berbahaya dinetralkan, angka negatif dan teks biasa tetap', () => {
  const { neutral } = loadExporter().ex._test;
  assert.equal(neutral('=HYPERLINK("http://x")'), "'=HYPERLINK(\"http://x\")");
  assert.equal(neutral('+cmd'), "'+cmd");
  assert.equal(neutral('@SUM(1)'), "'@SUM(1)");
  assert.equal(neutral('-cmd'), "'-cmd");
  assert.equal(neutral('-5'), '-5');
  assert.equal(neutral('-5.25'), '-5.25');
  assert.equal(neutral('Gula pasir'), 'Gula pasir');
});

test('csv: kutip dan netralisasi bekerja bersama', () => {
  const { csv } = loadExporter().ex._test;
  assert.equal(csv('a,b'), '"a,b"');
  assert.equal(csv('=1+1'), "'=1+1");
  assert.equal(csv(null), '');
});

test('exportJson: apiKey TIDAK ikut ke file backup dan state asli tidak berubah', () => {
  const { ex, captured } = loadExporter();
  const state = { barang: [], cloud: { apiKey: 'RAHASIA-XYZ', workspaceId: 'ws-1' } };
  ex.exportJson(state);
  const out = captured[0].text;
  assert.ok(!out.includes('RAHASIA-XYZ'));
  assert.ok(out.includes('ws-1'));
  assert.equal(state.cloud.apiKey, 'RAHASIA-XYZ');
});

test('exportExcel: sel berawalan = dinetralkan dan di-escape', () => {
  const { ex, captured } = loadExporter();
  ex.exportExcel({ barang: [{ id: 1, nama: '=EVIL()<b>', stok: 1, uom: 'kg', hargaUnit: 1, limit: 1 }] });
  assert.ok(captured[0].text.includes("&#39;=EVIL()&lt;b&gt;"));
});
