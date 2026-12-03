'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

test('exporter UI memindahkan Orchestra ke atas dan menghilangkan kartu pusat lama', () => {
  const source = fs.readFileSync(path.join(__dirname, '../public/velora-exporter.js'), 'utf8');
  assert.doesNotThrow(() => new vm.Script(source));
  assert.match(source, /hero\.after\(orchestrator\)/);
  assert.match(source, /AI Intelligence Center/i);
  assert.match(source, /title\.textContent = 'ORCHESTRATOR'/);
  assert.match(source, /Ringkasan data toko hanya dikirim setelah persetujuan privasi/);
  assert.match(source, /status\.textContent = 'Selesai'/);
  assert.doesNotMatch(source, /Analis Stok|Pemasaran, Desainer/);
});
