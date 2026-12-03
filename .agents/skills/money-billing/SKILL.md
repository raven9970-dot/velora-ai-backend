---
name: money-billing
description: Gunakan saat menyentuh nominal uang, harga, pajak, pembulatan, paket FREE/PREMIUM/PRO, trial 14 hari, entitlement/kuota, approval paket, pembayaran, atau webhook di VELORA.
---

## STATUS REPO SAAT INI (v6.1.4)
Belum ada pembayaran, subscription, atau trial. Aplikasi hanya menghitung harga jual/HPP di sisi klien; cara penyimpanan angka itu belum diaudit. Sebelum mengubah perhitungan, baca kodenya dan tambahkan tes. Seluruh bagian di bawah adalah TARGET untuk backend baru.


# Money & Billing

## Uang
- Rupiah = integer (Rp25.000 -> 25000). Dilarang float/Number desimal untuk uang. Gunakan integer (atau BigInt bila perlu) dan helper terpusat di packages untuk format/penjumlahan.
- Mata uang asing: simpan kode mata uang + minor unit yang benar per mata uang. Jangan asumsikan 2 desimal.
- Pajak (PPN), service charge, diskon, dan pembulatan: aturan harus konfigurabel dan disimpan sebagai snapshot pada transaksi (tarif, dasar, hasil). Jangan hardcode tarif di banyak tempat. Aturan pembulatan harus eksplisit dan diuji. Tarif pajak yang berlaku: konfirmasi ke pengguna/akuntan, jangan menebak.
- Batas hari bisnis (tutup shift, laporan harian) memakai Asia/Jakarta. Penyimpanan timestamp UTC (timestamptz).

## Subscription & trial
- Alur: Customer Registration -> Application Request -> Admin Review -> Owner Approval -> Payment Verification (berbayar) -> Admin Configuration -> Application Delivery -> Customer Activation.
- Field: trial_used_at, trial_started_at, trial_ends_at, activated_at, approval_status, subscription_status.
- FREE = 14 hari, satu kali per akun VELORA. Trial mulai saat aktivasi benar-benar dilakukan sistem. Tidak bisa diulang lewat logout, instal ulang, ganti perangkat, atau menambah produk lain (POS -> MARKET/AFFILIATE tidak dapat trial baru).
- Kunci anti-ulang: akun + email/telepon terverifikasi (unique constraint pada trial_records), bukan hanya username. Tambahkan deteksi penyalahgunaan dan kebijakan penanganan; tidak ada pencegahan multi-akun yang sempurna.
- Pengiriman aplikasi = pemberian akses akun, petunjuk instalasi, dan konfigurasi. Bukan source code.
- Entitlement dan usage quota dicek di backend setiap request yang relevan. Increment kuota harus atomik (hindari race).

## Pembayaran dan webhook
- Verifikasi signature webhook sebelum memproses apa pun.
- Idempotency: simpan event/payment id eksternal dengan unique constraint; pemrosesan ulang tidak boleh mengubah hasil.
- Proses dalam satu transaksi database; ubah status lewat state machine (tidak boleh loncat status).
- Rekonsiliasi: sediakan job yang mencocokkan status internal dengan penyedia pembayaran.
- Payment gateway, harga, dan kuota paket BELUM diputuskan. Jangan mengarang; implementasikan lewat abstraksi dan catat sebagai pertanyaan terbuka di docs/DECISIONS.md.

## Pengujian minimum
- Pembulatan dan pajak (kasus batas), tanpa float.
- Aktivasi FREE dan perhitungan 14 hari; percobaan trial kedua ditolak (termasuk lewat produk lain).
- Entitlement PREMIUM/PRO ditegakkan di API meski UI dimanipulasi.
- Webhook ganda/replay tidak menggandakan efek; signature salah ditolak.
