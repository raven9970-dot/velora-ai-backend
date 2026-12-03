---
name: tenancy-auth
description: Gunakan saat menyentuh login, session, password, role/RBAC, tenant isolation, Row Level Security, audit log, atau endpoint API yang membaca/menulis data per organisasi/toko di VELORA.
---

## STATUS REPO SAAT INI (v6.1.4)
Belum ada akun pengguna, tenant, atau database. API dilindungi satu token bersama `VELORA_ACCESS_TOKEN` (Bearer, min. 24 karakter, perbandingan constant-time); data bisnis ada di localStorage browser. Yang berlaku SEKARANG: jangan log atau mengirim token/apiKey keluar perangkat (payload sync dan file ekspor sudah dibersihkan), validasi input di setiap endpoint, CORS dapat dibatasi lewat `VELORA_ALLOWED_ORIGINS`. Bagian lain di bawah (RBAC, RLS, MFA, tenant_id) adalah TARGET untuk backend baru; jangan dibangun di atas token bersama.


# Tenancy & Auth

## Tenant isolation
- Tenant (organization/store) diambil dari session di server. Jangan percaya tenant_id dari body, query, atau header klien.
- Setiap tabel data bisnis punya tenant_id. Semua query WAJIB difilter tenant_id. Buat helper/repository yang memaksa filter ini, jangan menulis filter manual di tiap endpoint.
- Lapisan kedua: PostgreSQL Row Level Security. Pada tiap transaksi set konteks (mis. `set_config('app.tenant_id', $1, true)` di dalam `$transaction`) lalu buat policy per tabel. Ini mengurangi dampak bila ada filter yang terlewat.
- Index komposit selalu dimulai dari tenant_id untuk tabel besar.

## RBAC
- Pemeriksaan izin di server pada setiap endpoint (route handler, server action, job). UI hanya menyembunyikan, bukan mengamankan.
- Role: Owner, Admin (Control Center); di POS: owner, supervisor, kasir; di Market: buyer, seller. Izin berbasis permission, bukan nama role yang di-hardcode di banyak tempat (gunakan package permissions).
- Default deny. Endpoint baru tanpa deklarasi izin harus gagal di review.

## Autentikasi
- Username unik dan wajib; password wajib. Hash Argon2id. Form password + konfirmasi memiliki tombol mata show/hide.
- Wajib ada alur lupa/reset password (token sekali pakai, kedaluwarsa pendek, tidak membocorkan apakah akun ada).
- MFA wajib untuk Admin dan Owner (TOTP minimum).
- Verifikasi email atau nomor telepon WAJIB sebelum aktivasi trial (lihat money-billing).
- Session: dapat dicabut (logout, ganti password, revoke oleh Admin). Cookie HttpOnly, Secure, SameSite.
- CSRF untuk request berbasis cookie; CORS allowlist; rate limiting pada login, reset password, dan registrasi; secure headers; validasi input dengan Zod di setiap batas sistem.
- CSRF bukan satu-satunya kontrol: tetap perlu autentikasi, otorisasi, validasi, dan rate limit.

## Audit log
- Catat aktor, tenant, aksi, objek, waktu, IP/perangkat untuk: approval Owner, konfigurasi Admin, perubahan paket, pembayaran, publikasi kampanye, perubahan role.
- Jangan simpan password, token, atau secret di log.

## Pengujian minimum
- Akses tanpa login ditolak (401).
- User tenant A tidak bisa membaca/menulis data tenant B (endpoint dan RLS).
- Eskalasi role ditolak (kasir tidak bisa aksi Admin/Owner).
- Session yang dicabut tidak bisa dipakai lagi.
- Username duplikat ditolak; show/hide password berfungsi.
