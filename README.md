# VELORA AI Designer + Orkestrator 6.1.4 (Vercel)

- `public/` = aplikasi (index.html, velora-exporter.js)
- `api/` = backend serverless: `health`, `ai/designer/generate` (gambar), `ai/orchestrator` (multi-agen teks)
- `tests/` = unit test (`npm test`, runner bawaan Node, tanpa dependency)
- `AGENTS.md`, `.agents/skills/`, `docs/DECISIONS.md` = panduan untuk agent AI dan catatan keputusan

## Environment Variables (Vercel)
Wajib: `OPENAI_API_KEY`, `VELORA_ACCESS_TOKEN` (min. 24 karakter).
Opsional: `VELORA_ALLOWED_ORIGINS` (mis. `https://app.contoh.com,https://localhost`; kosong = semua origin, perilaku lama), `VELORA_TEXT_MODEL` (default `gpt-4.1-mini`, pastikan tersedia di akun OpenAI Anda), `DESIGNER_REQUESTS_PER_MINUTE` (3), `ORCHESTRATOR_REQUESTS_PER_MINUTE` (6).
Setelah mengubah env, Redeploy.

## Perubahan 6.1.4
- Baru: endpoint `/api/ai/orchestrator` yang sebenarnya (sebelumnya hanya kode browser salah tempat di `api/`). Router memilih agen (stok, pemasaran, desainer, keuangan), agen tanpa tool, hasil digabung.
- Aman: `apiKey` tidak lagi ikut terkirim ke backend sync dan tidak tertulis di file backup JSON; workspace ID baru dibuat acak (pengguna lama tetap memakai ID tersimpan); ekspor CSV/Excel menetralkan formula injection; CORS dapat dibatasi.
- Privasi: Orkestrator menampilkan pemberitahuan dan meminta persetujuan sebelum ringkasan stok/penjualan (maks 5.500 karakter) dikirim ke OpenAI.
- Kebersihan: duplikat file di root dibuang, `maxDuration` dipertahankan (generate 300 dtk, orkestrator 120 dtk), tes otomatis ditambahkan.
- Penting: jika `apiKey` pernah dipakai di fitur sync versi sebelumnya, key itu mungkin sudah tersimpan di backend/file backup Anda. Ganti (rotate) key tersebut.
