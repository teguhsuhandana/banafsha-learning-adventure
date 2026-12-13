# Panduan konfigurasi Supabase BANAFSHA Learning 2.0

Dokumen ini khusus untuk proyek Supabase BARU BANAFSHA Learning 2.0. Jangan memakai proyek Supabase aplikasi lama.

## Informasi proyek

- Project URL: https://ogimjpvdwfnmwxwtrvbr.supabase.co
- Project dashboard: https://supabase.com/dashboard/project/ogimjpvdwfnmwxwtrvbr
- Environment variable URL: NEXT_PUBLIC_SUPABASE_URL
- Environment variable key: NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

## A. Ambil Publishable Key

1. Buka Project Settings > API Keys pada dashboard proyek.
2. Salin nilai di bagian Publishable Key (awalan biasanya sb_publishable_).
3. Jangan salin Secret Key atau service_role key.
4. Jangan kirim key rahasia ke chat atau menaruhnya di file yang di-commit ke GitHub.

## B. Atur alamat autentikasi Supabase

Buka Authentication > URL Configuration.

- Site URL: alamat domain aplikasi BANAFSHA yang sudah aktif.
- Redirect URLs: tambahkan http://localhost:3000/auth/callback untuk pengujian lokal.
- Setelah domain Vercel tersedia, tambahkan https://NAMA-PROYEK.vercel.app/auth/callback.
- Untuk reset password, tambahkan juga https://NAMA-PROYEK.vercel.app/auth/reset-password dan http://localhost:3000/auth/reset-password.

Jangan menebak domain Vercel. Gunakan alamat persis yang tampil pada Project Settings Vercel.

## C. Environment variable lokal

Di folder utama proyek, buat file bernama .env.local (jangan unggah file ini ke GitHub), lalu isi:

NEXT_PUBLIC_SUPABASE_URL=https://ogimjpvdwfnmwxwtrvbr.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=ISI_PUBLISHABLE_KEY_DI_SINI
GEMINI_API_KEY=ISI_GEMINI_API_KEY_DI_SINI

Ganti teks ISI_... dengan nilai milik sendiri. Jangan menambahkan tanda kutip. Jangan pernah memasukkan database password, Secret Key, atau service_role key ke variabel NEXT_PUBLIC.

## D. Environment variable Vercel

Di Vercel:
1. Buka project BANAFSHA Learning 2.0.
2. Pilih Settings > Environment Variables.
3. Tambahkan tiga nama variabel yang sama seperti bagian C.
4. Isi URL dengan Project URL di atas, dan isi key/API key secara langsung dari sumber masing-masing.
5. Aktifkan untuk Production, Preview, dan Development sesuai kebutuhan.
6. Simpan, lalu lakukan Redeploy agar variabel terbaca oleh aplikasi.

## E. Status migrasi database

File SQL di supabase/migrations adalah rancangan awal pemisahan data orang tua dan siswa. Jangan jalankan SQL lama dari docs/langkah-supabase-aman.sql atau docs/langkah-supabase-tahap11.sql pada proyek baru: kebijakan lama memberi akses anon terlalu luas dan tidak sesuai model keamanan orang tua/siswa.

PENTING: jangan jalankan migration awal sebelum integrasi penyimpanan aktivitas belajar selesai diselaraskan dengan tabel dan kolom yang benar-benar dipakai aplikasi. Saat ini lib/data.ts masih memakai adapter contoh dalam memori (users/accounts/tasks); data itu hilang saat halaman dimuat ulang. Migration awal belum membuat seluruh tabel bank soal, indikator, hasil latihan, dan riwayat yang dibutuhkan modul belajar. Migration harus diperluas dan diuji sebelum digunakan.

## F. Cara menjaga rahasia

- Aman untuk browser: Project URL dan Publishable Key.
- Rahasia server saja: GEMINI_API_KEY.
- Rahasia database: password database, Secret Key, dan service_role key. Jangan taruh di NEXT_PUBLIC, jangan commit ke GitHub, dan jangan kirim lewat chat.
