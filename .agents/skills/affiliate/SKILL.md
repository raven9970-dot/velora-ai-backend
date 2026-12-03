---
name: affiliate
description: Gunakan saat menyentuh VELORA AFFILIATE (jaringan affiliate, link dan UTM, click/conversion tracking, atribusi, komisi, withdrawal, pengungkapan afiliasi).
---

## STATUS REPO SAAT INI (v6.1.4)
Belum ada kode affiliate. Seluruh isi di bawah adalah TARGET.


# Affiliate

## Jaringan
- Target: Shopee Affiliate, Lazada Affiliate, TikTok Shop Affiliate, Amazon Associates, Awin, CJ Affiliate, Impact, dll. Ketersediaan API/akses partner belum diverifikasi: status konektor default NOT CONNECTED.
- Alibaba.com dan AliExpress adalah layanan/program berbeda. Jangan digabung dalam satu model tanpa pembeda jaringan.
- Tiap jaringan punya adapter sendiri; aturan atribusi dan jendela atribusi dikonfigurasi per jaringan, bukan hardcode global.

## Link dan tracking
- Pembuatan link affiliate + UTM terkontrol; simpan parameter yang dipakai.
- Click tracking: catat waktu, link, dan data minimum. Pertimbangkan privasi dan retensi (kebijakan data belum diputuskan; jangan menyimpan data pribadi berlebih).
- Conversion hanya dari data validasi jaringan (postback/laporan/API resmi), bukan dari klik.

## Komisi
- Status: pending, approved, rejected, paid. Komisi tidak boleh dianggap final dari klik; nominal dan status mengikuti data jaringan.
- Idempotency: unique constraint pada (network, external_conversion_id) agar komisi tidak ganda. Pemrosesan ulang (retry, webhook ganda, sinkronisasi ulang) tidak boleh menambah komisi.
- Perubahan status (mis. approved -> rejected karena refund) harus dapat dibalik secara akuntansi: pakai ledger append-only, bukan menimpa angka.
- Nominal integer; mata uang asing dengan kode dan minor unit.

## Withdrawal
- Hanya saldo approved yang dapat ditarik; pending tidak bisa. Verifikasi identitas/rekening sesuai kebijakan. Proses dalam transaksi database dengan lock/idempotency key. Audit log untuk setiap penarikan.

## Kepatuhan
- Sertakan pengungkapan bahwa tautan adalah tautan afiliasi sesuai ketentuan program.
- Kebijakan komisi, refund, dan syarat layanan belum diputuskan: catat di docs/DECISIONS.md, jangan mengarang.

## Pengujian minimum
- Click dan conversion tracking sesuai data jaringan.
- Konversi yang sama dikirim dua kali -> satu komisi.
- Perubahan status komisi tercermin di ledger.
- Withdrawal melebihi saldo approved ditolak; withdrawal ganda (replay) tidak menggandakan.
