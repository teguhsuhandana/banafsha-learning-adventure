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

Gunakan seluruh migrasi di folder `supabase/migrations` sesuai urutan nama file, bukan hanya migrasi pertama. Untuk database baru, jalankan satu per satu dari urutan berikut:

1. `202612130001_parent_student_security.sql`
2. `202612140001_fix_question_results_insert_rls.sql`
3. `202612140002_expand_international_skill_catalog.sql`
4. `202612140003_learning_material_library.sql`
5. `202612140004_custom_topic_material_link.sql`
6. `202612140005_material_learning_summaries.sql`
7. `202612140006_add_ipas_and_arts_curriculum.sql`
8. `202612140007_normalize_arts_subject_name.sql`
9. `202612140008_allow_trusted_curated_question_seeds.sql`
10. `202612140009_seed_six_subject_question_bank.sql`
11. `202612140010_correct_false_media_reference_questions.sql`

Cara menjalankan untuk setup manual:
1. Buka Supabase > SQL Editor.
2. Klik New query.
3. Buka file migrasi sesuai urutan di GitHub, salin seluruh isinya, lalu tempel ke SQL Editor.
4. Pastikan project dashboard yang terbuka adalah proyek yang benar.
5. Klik Run dan pastikan tidak ada pesan error sebelum lanjut ke file berikutnya.
6. Setelah semua migrasi selesai, jalankan `supabase/verify/verify_learning_schema.sql`.

Hasil katalog yang diharapkan adalah 50 keterampilan untuk enam mata pelajaran dan 600 soal kurasi awal (100 per mapel). Migrasi 009 mengisi bank tersebut secara idempoten; soal baru hasil generator dapat bertambah setelah anak berlatih.

Jangan jalankan file lama `docs/langkah-supabase-aman.sql` atau `docs/langkah-supabase-tahap11.sql`. File lama memakai kebijakan akses yang bukan untuk proyek baru.

Catatan database BANAFSHA aktif: migrasi katalog IPAS/Seni & Budaya 006, koreksi nama subjek 007, dukungan seed kurasi tepercaya 008, bank soal 600 butir 009, dan koreksi media-reference 010 telah diterapkan atau diverifikasi pada project `ogimjpvdwfnmwxwtrvbr`. Semua migrasi memakai pola idempoten untuk mencegah duplikasi. Jangan menghapus riwayat latihan saat memperbarui katalog atau bank soal.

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
