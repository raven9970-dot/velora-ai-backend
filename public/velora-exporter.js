/* VELORA external export helpers — dependency-free browser module. */
(function () {
  'use strict';
  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  function stamp() { return new Date().toISOString().replace(/[:.]/g, '-'); }
  // Netralkan formula injection: sel teks berawalan = + - @ (selain angka) diberi tanda petik di depan.
  function neutral(s) {
    return (/^[=+\-@\t\r]/.test(s) && !/^-?\d+([.,]\d+)?$/.test(s)) ? "'" + s : s;
  }
  function csv(value) {
    const s = neutral(value == null ? '' : String(value));
    return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  // Salinan state untuk ekspor: apiKey tidak boleh ikut tertulis ke file backup.
  function sanitizeState(state) {
    const copy = JSON.parse(JSON.stringify(state || {}));
    if (copy.cloud) delete copy.cloud.apiKey;
    return copy;
  }
  function rowsForState(state) {
    const rows = [['jenis','id','nama','qty','satuan','harga_unit','harga_jual','hpp','batas_stok','tanggal','keterangan','data_json']];
    (state.barang || []).forEach(x => rows.push(['stok',x.id,x.nama,x.stok,x.uom,x.hargaUnit,'','',''+x.limit,'','','']));
    (state.stokLog || []).forEach(x => rows.push(['riwayat_stok',x.id || '',x.nama || x.namaBarang || '',x.qty,x.uom || '', '', '', '', '', x.waktu || x.createdAt || '', x.keterangan || x.catatan || '', JSON.stringify(x)]));
    (state.recipes || []).forEach(x => rows.push(['produk',x.id,x.nama,'','', '',x.hargaJual || '',x.hpp || '', '', '', '',JSON.stringify(x)]));
    (state.salesLog || []).forEach(x => rows.push(['penjualan',x.id || '',x.namaProduk || x.nama || '',x.qty || '',x.uom || '', '',x.totalHarga || '', '', '',x.waktu || x.createdAt || '',x.keterangan || '',JSON.stringify(x)]));
    return rows;
  }

  // UI-only first step: surface the existing Orchestra panel near the top of Ecosystem,
  // without suggesting that individual agents are user-facing modules.
  function arrangeOrchestrator() {
    const panel = document.getElementById('panel-ecosystem');
    const orchestrator = document.getElementById('aiOrchestrator');
    if (!panel || !orchestrator) return;

    const hero = panel.querySelector('.ecosystem-hero');
    if (hero && hero.nextElementSibling !== orchestrator) hero.after(orchestrator);
    else if (!hero && panel.firstElementChild !== orchestrator) panel.prepend(orchestrator);

    const heading = orchestrator.querySelector('h2');
    if (heading) heading.innerHTML = 'ORCHESTRATOR <span class="muted">Asisten bisnis</span>';
    const note = orchestrator.querySelector('.ecosystem-note');
    if (note) note.textContent = 'Satu asisten AI untuk membantu analisis dan pekerjaan bisnis. Ringkasan data toko hanya dikirim setelah persetujuan privasi.';

    // Remove the old, duplicate intelligence-center card; the live Orchestra is now the center.
    for (const card of panel.querySelectorAll('.card')) {
      const title = card.querySelector('h2');
      if (card !== orchestrator && title && /AI Intelligence Center/i.test(title.textContent)) card.remove();
    }

    // Rename the former Intelligence Center tile in the ecosystem grid; do not expose agent names.
    for (const module of panel.querySelectorAll('.ecosystem-module')) {
      const title = module.querySelector('strong');
      if (title && /AI Intelligence Center/i.test(title.textContent)) {
        title.textContent = 'ORCHESTRATOR';
        const description = module.querySelector('p');
        if (description) description.textContent = 'Asisten bisnis dan koordinasi pekerjaan dari satu tempat.';
        const state = module.querySelector('.module-state');
        if (state) state.textContent = 'MVP tersedia';
      }
    }

    // Keep completion status concise; agent identities remain an implementation detail.
    const status = document.getElementById('orcStatus');
    if (status && !status.dataset.agentStatusCompact) {
      status.dataset.agentStatusCompact = '1';
      new MutationObserver(() => {
        if (status.textContent.startsWith('Selesai')) status.textContent = 'Selesai';
      }).observe(status, { childList: true, characterData: true, subtree: true });
    }
  }

  window.VeloraExternalExporter = {
    _test: { neutral, csv, sanitizeState, rowsForState },
    exportJson(state) {
      const payload = { app: 'VELORA', exportedAt: new Date().toISOString(), data: sanitizeState(state) };
      downloadBlob(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' }), `velora-backup-${stamp()}.json`);
    },
    exportCsv(state) {
      const content = '\ufeff' + rowsForState(state).map(row => row.map(csv).join(',')).join('\r\n');
      downloadBlob(new Blob([content], { type: 'text/csv;charset=utf-8' }), `velora-data-${stamp()}.csv`);
    },
    exportExcel(state) {
      const rows = rowsForState(state);
      const html = '<!doctype html><html><head><meta charset="utf-8"></head><body><table border="1">' +
        rows.map((row, i) => '<tr>' + row.map(cell => `<${i === 0 ? 'th' : 'td'}>${neutral(String(cell == null ? '' : cell)).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}</${i === 0 ? 'th' : 'td'}>`).join('') + '</tr>').join('') +
        '</table></body></html>';
      downloadBlob(new Blob([html], { type: 'application/vnd.ms-excel;charset=utf-8' }), `velora-data-${stamp()}.xls`);
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrangeOrchestrator, { once: true });
  else arrangeOrchestrator();
})();
