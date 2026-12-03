---
name: db-migrations
description: Gunakan saat mengubah skema database, menulis query Prisma/SQL, menambah indeks atau constraint, menjalankan migration, atau merancang sinkronisasi offline POS di VELORA.
---

## STATUS REPO SAAT INI (v6.1.4)
Belum ada database. "Sync cloud" di aplikasi hanya mendorong/menarik seluruh state ke endpoint yang diisi pengguna (REST/Supabase/Firebase); apiKey tidak lagi ikut di payload. Seluruh isi di bawah adalah TARGET saat backend dengan database dibuat.


# Database & Migrations (PostgreSQL + Prisma)

## Migration
- Lokal: `prisma migrate dev`. CI/staging/production: `prisma migrate deploy`.
- DILARANG `prisma db push` dan `prisma migrate reset` di staging/production.
- Jangan mengedit migration yang sudah diterapkan; buat migration baru.
- Perubahan destruktif (drop/rename kolom) memakai pola expand/contract: tambah -> migrasi data -> pakai -> hapus di rilis berikutnya.
- Baca SQL migration sebelum diterapkan. Backup dan uji restore sebelum migration besar di production.
- Seed tidak boleh berisi secret atau data pelanggan nyata.

## Skema
- Foreign key, unique constraint, dan index untuk setiap relasi dan pola query. Index komposit diawali tenant_id pada tabel multi-tenant.
- Uang: integer. Waktu: timestamptz (UTC).
- Operasi yang mengubah stok, uang, saldo, atau komisi harus dalam transaksi database dengan penanganan race (lock/versi/constraint).
- Tindakan sensitif menulis audit_logs dalam transaksi yang sama.

## Query
- Prisma: gunakan `select` eksplisit untuk membatasi kolom; hindari N+1 (gunakan include/join terukur atau batch).
- SQL mentah: hanya parameterized (`$queryRaw` tagged template). Dilarang `$queryRawUnsafe` dengan input pengguna. Hindari `SELECT *`.
- Pagination wajib untuk list besar (cursor lebih disukai).

## Sinkronisasi offline POS (RANCANG DULU sebelum dibangun)
Skema saat ini belum mencakup ini. Sebelum menulis kode POS offline, usulkan desain dan tunggu persetujuan:
- device_id, client-generated UUID per transaksi/item, tabel outbox di klien, dan sync log di server.
- Kebijakan konflik yang eksplisit (stok negatif, harga berubah saat offline, transaksi ganda).
- Idempotency pada endpoint sync (UUID klien sebagai kunci).
- Perangkat keras (printer thermal, barcode scanner, cash drawer) memengaruhi pilihan Tauri vs Expo vs PWA; catat sebagai keputusan di docs/DECISIONS.md.

## Pengujian minimum
- Migration dari nol dan dari snapshot sebelumnya berhasil.
- Constraint unik dan FK menolak data buruk.
- Transaksi stok/uang rollback penuh saat gagal.
- Restore backup terbukti berjalan.
