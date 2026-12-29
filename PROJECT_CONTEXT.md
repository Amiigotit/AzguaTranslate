# AzguaTranslate - Konteks Proyek

## Tujuan
Aplikasi web penerjemah (terinspirasi DeepL, identitas sendiri) yang benar-benar berfungsi.

## Teknologi
React, Vite, TypeScript, Tailwind CSS v4, Lucide, Supabase, Cloudflare Pages/Workers.
Dikerjakan di GitHub Codespaces.

## Aturan kerja
- Pengguna pemula: bertahap, kode lengkap per file, sebutkan lokasinya.
- Berhenti setelah tiap tahap, tunggu konfirmasi, simpan dan push ke GitHub.
- Perbarui file ini setiap selesai tahap penting.
- Jika limit Claude habis, buat ringkasan serah-terima lengkap.
- Claude baru: baca file ini dan periksa kode sebelum melanjutkan.
- Lanjutkan dari tahap terakhir yang benar-benar selesai; jangan mengulang.
- Jangan hapus/timpa kode yang berfungsi tanpa alasan dan persetujuan.
- Tidak memasang apa pun di laptop, tidak mengunduh ZIP proyek.
- Tidak ada layanan berbayar tanpa persetujuan; jelaskan batas kuota gratis.
- Secret tidak boleh ada di frontend atau repository.
- Tidak ada fitur atau tombol palsu.

## Fitur yang diminta
- Penerjemah: pilih/deteksi/tukar bahasa, salin, hapus, loading, error.
- Riwayat (cari, hapus): login di Supabase, tamu hanya di memori sesi.
- Akun Supabase (daftar, login, logout) + mode tamu; RLS wajib.
- Favorit, glosarium, dark/light mode, responsif, empty state.
- Dokumen TXT/DOCX/PDF jika memungkinkan; tidak disimpan permanen.

## Tahapan
1 Persiapan | 2 UI utama | 3 API terjemahan | 4 Supabase + auth
5 Riwayat, favorit, glosarium | 6 Dark mode + responsif | 7 Dokumen
8 Pengujian | 9 Persiapan deploy | 10 Deploy Cloudflare Pages

## Struktur folder
index.html, vite.config.ts, tsconfig.json, package.json, public/,
src/{main.tsx, App.tsx, index.css}

## Status
- Tahap saat ini: 3 selesai, berikutnya Tahap 4
- Selesai: fondasi, UI utama, terjemahan DeepL (maks 500 karakter)
- Belum selesai: auth, riwayat, favorit, glosarium, dark mode, dokumen, deploy
- File baru: functions/api/translate.ts (Pages Function)
- Keputusan: pakai DeepL Developer (1 juta karakter total); jika habis, pindah ke Cloudflare Workers AI
- Menjalankan: npm run full (port 8788)
- Environment variables: DEEPL_API_KEY (di .dev.vars, jangan di-commit)
- Catatan: endpoint belum punya pembatas permintaan; tambahkan sebelum deploy
- Error: tidak ada
- Langkah berikutnya: Supabase dan autentikasi
