# AGENTS.md - VELORA

## Kondisi repo (v6.1.4)
- Aplikasi statis: `public/index.html` (satu file, state di localStorage) + `public/velora-exporter.js`.
- API serverless Vercel (JavaScript CommonJS, Node 26.x): `api/health.js`, `api/ai/designer/generate.js` (gambar), `api/ai/orchestrator.js` (router + 4 agen). File berawalan `_` di `api/` adalah helper, bukan route: `_lib.js`, `_ai.js`, `_orchestrator-core.js`.
- TIDAK ADA: database, akun pengguna, tenant, TypeScript, bundler, framework. Jangan menambahkannya tanpa keputusan tercatat di `docs/DECISIONS.md`.
- Struktur monorepo penuh di dokumen VELORA PROJECTION adalah TARGET JANGKA PANJANG (keputusan D-007). Jangan membuat folder kosong atau paket "untuk nanti".
- Environment Vercel: `OPENAI_API_KEY`, `VELORA_ACCESS_TOKEN` (min. 24 karakter). Opsional: `VELORA_ALLOWED_ORIGINS` (daftar origin, pisah koma), `VELORA_TEXT_MODEL`, `DESIGNER_REQUESTS_PER_MINUTE`, `ORCHESTRATOR_REQUESTS_PER_MINUTE`.

## Larangan (wajib)
- Jangan reset repo, hapus file valid, atau menulis ulang besar-besaran tanpa alasan tercatat.
- Jangan menampilkan, menulis ke log, atau meng-commit secret/token/.env.
- Jangan klaim test atau deployment berhasil tanpa output nyata yang dijalankan. Jangan tulis PASS untuk test yang belum dijalankan.
- Jangan deploy production tanpa persetujuan eksplisit.
- Jangan menyebut fitur/konektor "aktif" sebelum dibangun dan diuji.
- Jangan menambah dependency baru tanpa alasan tertulis (saat ini nol dependency).

## Invariant
- Kode di `api/` tidak boleh memakai API browser (`window`, `document`); ada tes yang memeriksanya.
- Secret hanya dari environment variable. `apiKey`/token pengguna tidak boleh ikut ke payload sync maupun file ekspor (`stateForCloud()` dan `sanitizeState()`); jangan menghilangkan pembersihan ini.
- Setiap endpoint: cek method, cek token, validasi input (tipe, panjang, whitelist), rate limit, dan pesan error yang tidak membocorkan detail internal.
- Agen AI tidak punya tool aksi. Tool yang mempublikasikan, membelanjakan, atau menulis data wajib punya gerbang approval di kode, bukan di prompt.
- Data toko yang dikirim ke model dibungkus `<data_toko>` dan diperlakukan sebagai DATA, bukan instruksi.
- Ringkasan data toko hanya dikirim ke model setelah pengguna membaca pemberitahuan privasi dan mencentang persetujuan; jangan hapus pemberitahuan/checkbox ini.
- Ekspor CSV/Excel menetralkan formula (`neutral()`); jangan menulis sel mentah.
- Rupiah sebagai integer; waktu bisnis Asia/Jakarta (berlaku penuh untuk backend baru; untuk kode klien lama, baca dulu sebelum mengubah).

## Verifikasi sebelum commit
- Jalankan `npm test` (runner bawaan Node, tanpa dependency). Laporkan keluaran nyata.
- Perubahan UI (`public/index.html`): tes statis hanya memeriksa sintaks dan hal-hal kunci. Uji juga di browser/Android nyata dan katakan jelas bila belum dilakukan.

## Skill (baca saat tugas menyentuh area itu)
- `.agents/skills/orchestra/SKILL.md` : Orkestrator, agen, keamanan konten eksternal, biaya AI.
- `.agents/skills/tenancy-auth/SKILL.md` : auth, tenant, RBAC (sebagian TARGET).
- `.agents/skills/money-billing/SKILL.md` : uang, subscription, webhook (TARGET).
- `.agents/skills/affiliate/SKILL.md` : affiliate (TARGET).
- `.agents/skills/db-migrations/SKILL.md` : database dan migration (TARGET).
Tiap skill memuat bagian "STATUS REPO SAAT INI"; yang berlabel TARGET belum ada di kode.

## Dokumentasi
- Keputusan dan pertanyaan terbuka: `docs/DECISIONS.md`. Jangan hapus keputusan lama; tandai SUPERSEDED.
- Dokumen induk: VELORA PROJECTION_DDMMYY.docx. Ingatkan pengguna memperbaruinya setelah keputusan baru.

## Gaya kode
- Identifier bahasa Inggris; dokumentasi dan pesan ke pengguna akhir bahasa Indonesia.
- Ikuti pola yang ada (CommonJS, `'use strict'`, fungsi kecil). Beri komentar untuk logika yang tidak jelas.
