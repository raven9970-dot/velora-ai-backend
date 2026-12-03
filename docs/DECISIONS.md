# VELORA - Decision Log

Terakhir diperbarui: 03-12-2026. Jangan hapus keputusan lama; tandai SUPERSEDED bila diganti.
Sumber: VELORA PROJECTION_031226.docx (v1.0) + masukan review 03-12-2026.

## A. Keputusan DIKUNCI
| ID | Keputusan | Tanggal |
| --- | --- | --- |
| D-001 | Tiga produk: VELORA POS, VELORA MARKET + ORCHESTRA, VELORA AFFILIATE, di atas Core Platform + Control Center | 03-12-2026 |
| D-002 | VELORA MARKET = BOTH (Commerce + ORCHESTRA, dua subsistem terintegrasi) | 03-12-2026 |
| D-003 | Admin mengolah pendaftaran sampai pengiriman akses; Owner menyetujui pengajuan paket | 03-12-2026 |
| D-004 | FREE trial 14 hari, satu kali per akun VELORA, tidak bisa diulang | 03-12-2026 |
| D-005 | Semua pengguna wajib username + password; form password ada tombol mata show/hide | 03-12-2026 |
| D-006 | Target perangkat: Android, Windows, macOS, tablet, desktop (iOS BELUM diputuskan) | 03-12-2026 |
| D-007 | Struktur repo BERTAHAP: satu repo, satu bahasa (JavaScript sekarang). Fase 1 (sekarang) = aplikasi statis + fungsi serverless Vercel; monorepo penuh = target jangka panjang, dipecah hanya saat ada kode bersama nyata | 03-12-2026 |
| D-008 | Opsi A: tetap JavaScript, perbaiki paket v6.1.3 (zip) sebagai basis, hasilnya v6.1.4. Versi GitHub lama dan VELORA 6.0 tidak dijadikan basis | 03-12-2026 |
| D-009 | Privasi Orkestrator: ringkasan stok/penjualan (maks 5.500 karakter, tanpa data pelanggan) hanya dikirim ke OpenAI setelah pengguna membaca pemberitahuan dan mencentang persetujuan di UI. Persetujuan disimpan di perangkat; pengguna dapat berhenti memakai | 03-12-2026 |

## B. Rekomendasi teknis (belum dikunci)
| ID | Rekomendasi |
| --- | --- |
| R-001 | Modular monolith + worker terpisah untuk Orchestra/job |
| R-002 | PostgreSQL + Prisma, Zod, Next.js API, queue Redis-compatible, storage S3-compatible |
| R-003 | Mobile Expo/React Native; desktop Tauri |

## C. Usulan dari review (disetujui secara umum, rincian BELUM dikunci)
| ID | Usulan | Status |
| --- | --- | --- |
| P-001 | Selesaikan ORCHESTRA dengan irisan MVP sempit (Orchestrator, Product Research, Profit, Copywriting, Landing Page) sebelum P3-P5 | USULAN |
| P-002 | FREE auto-approve dengan kebijakan Owner; approval manual hanya untuk paket berbayar dan diskon khusus | USULAN |
| P-003 | Verifikasi email/telepon WAJIB sebelum trial; kunci anti-ulang pada identitas terverifikasi | USULAN |
| P-004 | Putuskan apakah Commerce internal dibangun penuh atau cukup Orchestra + referral (cek kepatuhan hukum) | PERLU KEPUTUSAN |
| P-005 | Pertimbangkan PWA lebih dulu untuk POS; Tauri belakangan | USULAN |
| P-006 | Tambah Postgres Row Level Security sebagai lapisan kedua tenant isolation | USULAN |
| P-007 | MFA wajib untuk Admin/Owner; alur lupa/reset password | USULAN |
| P-008 | Desain sync offline POS (device_id, outbox, kebijakan konflik) sebelum implementasi POS | USULAN |
| P-009 | Approval iklan ditegakkan di tool layer + batas biaya AI per job/tenant + mitigasi prompt injection | USULAN |

## D. Pertanyaan terbuka
| ID | Pertanyaan | Pemilik | Tenggat |
| --- | --- | --- | --- |
| Q-001 | SELESAI: repo https://github.com/raven9970-dot/velora-ai-backend, branch main (publik) | - | - |
| Q-002 | iOS masuk target distribusi atau tidak | TBD | TBD |
| Q-003 | Harga, durasi, kuota, batas fitur per paket per produk | TBD | TBD |
| Q-004 | Payment gateway dan metode pembayaran | TBD | TBD |
| Q-005 | Logistik marketplace: sendiri atau pihak ketiga | TBD | TBD |
| Q-006 | Provider/model AI, batas biaya per job, fallback | TBD | TBD |
| Q-007 | Konektor mana yang punya API/akses partner yang disetujui | TBD | TBD |
| Q-008 | Kebijakan data, privasi, retensi, refund, komisi, syarat layanan | TBD | TBD |
| Q-009 | Distribusi aplikasi: direct download, app store, atau keduanya | TBD | TBD |
| Q-010 | Host worker Orchestra (bukan serverless Vercel) | TBD | TBD |
| Q-011 | Tarif/aturan PPN dan pembulatan untuk POS | TBD | TBD |
| Q-012 | Perangkat keras POS yang didukung (printer, scanner, cash drawer) | TBD | TBD |
| Q-013 | TERBUKA: `gpt-4.1-mini` masih tersedia di API OpenAI tetapi berstatus deprecated (berhenti 14-01-2027). Akses akun belum diverifikasi karena tidak ada kredensial. Default dipertahankan sampai pengguna mengonfirmasi; sebelum 14-01-2027 set `VELORA_TEXT_MODEL` ke ID model yang benar-benar tersedia dan sudah diverifikasi pada akun OpenAI, lalu redeploy. Jangan mengandalkan nama model contoh tanpa verifikasi akun | TBD | 2027-01-14 |
| Q-014 | Data bisnis hanya di localStorage browser (hilang bila dihapus). Kapan backend dengan akun + database dibuat (Opsi B)? | TBD | TBD |
| Q-015 | SELESAI: D-009 - pemberitahuan privasi + persetujuan eksplisit di UI sebelum ringkasan stok/penjualan dikirim ke OpenAI | - | 03-12-2026 |
