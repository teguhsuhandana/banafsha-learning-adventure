# Panduan konfigurasi Supabase BANAFSHA Learning 2.0

Dokumen ini khusus untuk proyek Supabase BARU BANAFSHA Learning 2.0. Jangan memakai proyek Supabase aplikasi lama.

## 1. Informasi proyek

- Project URL: https://ogimjpvdwfnmwxwtrvbr.supabase.co
- Project dashboard: https://supabase.com/dashboard/project/ogimjpvdwfnmwxwtrvbr
- Environment variable URL: NEXT_PUBLIC_SUPABASE_URL
- Environment variable key: NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

## 2. Ambil Publishable Key

1. Buka Project Settings > API Keys.
2. Salin nilai pada bagian Publishable Key (biasanya diawali sb_publishable_).
3. Jangan gunakan Secret Key atau service_role key.
4. Jangan kirim key ke chat atau menyimpannya di file yang di-commit ke GitHub.

## 3. Atur alamat autentikasi

Buka Authentication > URL Configuration.

Sebelum Vercel aktif, tambahkan URL pengujian lokal ini ke Redirect URLs:
- http://localhost:3000/auth/callback
- http://localhost:3000/auth/reset-password

Setelah alamat Vercel tersedia:
- Isi Site URL dengan alamat utama aplikasi Vercel.
- Tambahkan https://ALAMAT-VERCEL-ANDA/auth/callback ke Redirect URLs.
- Tambahkan https://ALAMAT-VERCEL-ANDA/auth/reset-password ke Redirect URLs.

Ganti ALAMAT-VERCEL-ANDA dengan domain Vercel yang benar-benar tampil di akun Anda. Jangan menebak domain.

Di Authentication > Providers > Email, aktifkan konfirmasi email agar pendaftaran memakai tautan verifikasi.

## 4. Buat file konfigurasi lokal

Di folder utama proyek, buat file bernama .env.local. File ini hanya ada di komputer Anda dan tidak boleh diunggah ke GitHub.

Isi:

NEXT_PUBLIC_SUPABASE_URL=https://ogimjpvdwfnmwxwtrvbr.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=ISI_PUBLISHABLE_KEY_DI_SINI
GEMINI_API_KEY=ISI_GEMINI_API_KEY_DI_SINI

Ganti teks ISI_... dengan nilai pribadi dari masing-masing layanan. Jangan tambahkan tanda kutip.

Jangan pernah memasukkan database password, Secret Key, atau service_role key ke variabel NEXT_PUBLIC.

## 5. Siapkan database baru

File migrasi utama:
supabase/migrations/202612130001_parent_student_security.sql

Migrasi ini sudah diselaraskan dengan tabel yang dipakai layar BANAFSHA saat ini:
- akun orang tua dan profil siswa;
- katalog materi (30 indikator awal kelas 2);
- bank soal dan media soal;
- riwayat latihan dan hasil per soal;
- kesalahan, penandaan soal, dan catatan belajar;
- pembatasan akses per akun orang tua melalui Row Level Security (RLS).

Cara menjalankan setelah kode di branch phase-0-security siap diuji:
1. Buka Supabase > SQL Editor.
2. Klik New query.
3. Buka file migrasi di GitHub dan salin seluruh isinya.
4. Tempel ke SQL Editor.
5. Periksa bahwa dashboard yang terbuka adalah proyek ogimjpvdwfnmwxwtrvbr.
6. Klik Run satu kali.
7. Pastikan hasilnya sukses tanpa pesan error.
8. Setelah itu, buka file `supabase/verify/verify_learning_schema.sql`, salin seluruh isinya ke SQL Editor, lalu klik Run. Pemeriksaan ini hanya membaca data; hasil yang diharapkan adalah 10 tabel dengan RLS aktif dan 30 indikator awal.

Jangan jalankan file lama docs/langkah-supabase-aman.sql atau docs/langkah-supabase-tahap11.sql. File lama memakai kebijakan akses yang terlalu terbuka dan bukan untuk proyek baru.

Catatan: migrasi menyiapkan struktur tabel dan 30 indikator awal, tetapi bank soal masih kosong. Soal dapat dibuat setelah akun masuk dan API Gemini dikonfigurasi. Migrasi belum dijalankan atau diuji pada database live.

## 6. Masukkan variabel ke Vercel

Setelah proyek Vercel baru dibuat dan terhubung ke repo banafsha-learning-adventure:

1. Buka Vercel project > Settings > Environment Variables.
2. Tambahkan NEXT_PUBLIC_SUPABASE_URL dengan nilai https://ogimjpvdwfnmwxwtrvbr.supabase.co.
3. Tambahkan NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY dengan Publishable Key dari Supabase.
4. Tambahkan GEMINI_API_KEY dengan API key dari Google AI Studio.
5. Aktifkan untuk Production, Preview, dan Development sesuai kebutuhan.
6. Simpan lalu lakukan Redeploy.

Masukkan nilai rahasia langsung di dashboard Vercel. Jangan mengirimkannya ke chat atau commit ke GitHub.

## 7. Cara menjaga rahasia

- Boleh dipakai di browser: Project URL dan Publishable Key.
- Rahasia server: GEMINI_API_KEY.
- Rahasia database: password database, Secret Key, dan service_role key. Jangan taruh di NEXT_PUBLIC, jangan commit ke GitHub, dan jangan kirim lewat chat.
