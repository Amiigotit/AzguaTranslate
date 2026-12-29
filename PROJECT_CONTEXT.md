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
- Tahap saat ini: 5 selesai, berikutnya Tahap 6
- Selesai: fondasi, UI, terjemahan DeepL, auth + tamu, riwayat, favorit, glosarium (RLS)
- Belum selesai: dark mode, responsif, dokumen, pengujian, deploy
- File baru: supabase/schema.sql (sudah dijalankan), src/lib/library.ts, src/components/{SavedList,Glossary}.tsx
- Menjalankan: npm run full (port 8788)
- Environment variables: DEEPL_API_KEY (.dev.vars); VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY (.env.local)
- Catatan: glosarium belum dipakai DeepL; daftar memuat maks 200 data terbaru
- Sebelum deploy: tinjau Confirm email; batasi endpoint terjemahan
- Error: tidak ada
- Langkah berikutnya: dark mode dan penyempurnaan responsif
