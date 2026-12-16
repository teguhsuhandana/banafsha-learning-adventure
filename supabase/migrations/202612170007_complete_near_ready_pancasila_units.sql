-- Add 13 reviewed, scenario-based challenge questions to complete two
-- near-ready Grade 2 Pancasila units. Prompts are unique and explanations
-- explicitly justify the correct action.

insert into public.questions (
  id, skill_id, subject, q_type, difficulty, prompt, options_json, answer,
  explain, curriculum_unit_id, curriculum_unit_link_type, cognitive_level,
  assessment_indicator, quality_status, generated_batch_id
) values
(
  'AUDIT-PP-B03-C01','PPK-3','Pendidikan Pancasila','MCQ','Challenge',
  'Kelompok Alya berbeda pendapat tentang pembagian tugas. Dua anak ingin menggambar, sedangkan satu anak belum mendapat tugas. Apa keputusan paling adil?',
  '["Membagi tugas sesuai kesepakatan dan memberi setiap anak peran","Membiarkan satu anak mengerjakan semuanya","Memilih tugas hanya untuk teman dekat","Membatalkan kerja kelompok"]'::jsonb,
  'Membagi tugas sesuai kesepakatan dan memberi setiap anak peran',
  'Kerja sama yang adil memberi kesempatan kepada semua anggota untuk berperan.',
  'PP-Y2-B03','mapped','Apply/Analyze','Membagi peran secara adil dalam kelompok','reviewed_pass','audit-pp-b03-challenge'
),
(
  'AUDIT-PP-B03-C02','PPK-3','Pendidikan Pancasila','MCQ','Challenge',
  'Seorang teman baru belum memahami aturan permainan yang disepakati. Beberapa anak ingin langsung meninggalkannya. Apa tindakan terbaik agar semua dapat bermain bersama?',
  '["Menjelaskan aturan dengan ramah lalu mengajak bermain","Menyuruhnya menonton saja","Mengubah aturan diam-diam agar ia kalah","Mengejek karena belum tahu aturan"]'::jsonb,
  'Menjelaskan aturan dengan ramah lalu mengajak bermain',
  'Menjelaskan aturan dan mengikutsertakan teman menunjukkan sikap peduli serta menghargai orang lain.',
  'PP-Y2-B03','mapped','Apply/Analyze','Mengikutsertakan teman dan menghargai perbedaan','reviewed_pass','audit-pp-b03-challenge'
),
(
  'AUDIT-PP-B04-C01','PPK-4','Pendidikan Pancasila','MCQ','Challenge',
  'Setelah istirahat, halaman sekolah penuh bungkus makanan. Ada tempat sampah di dekat kelas. Tindakan yang paling membantu menjaga lingkungan adalah ...',
  '["Memungut sampah yang aman dan memilahnya sesuai tempat sampah","Mendorong sampah ke selokan","Menunggu petugas tanpa melakukan apa pun","Menutup sampah dengan daun"]'::jsonb,
  'Memungut sampah yang aman dan memilahnya sesuai tempat sampah',
  'Sampah perlu dibuang dan dipilah dengan benar agar lingkungan tetap bersih.',
  'PP-Y2-B04','mapped','Apply/Analyze','Memilah dan membuang sampah pada tempatnya','reviewed_pass','audit-pp-b04-challenge'
),
(
  'AUDIT-PP-B04-C02','PPK-4','Pendidikan Pancasila','MCQ','Challenge',
  'Keran air di kamar mandi sekolah dibiarkan mengalir setelah digunakan. Apa yang sebaiknya dilakukan dan mengapa?',
  '["Menutup keran agar air tidak terbuang sia-sia","Membiarkannya karena air akan selalu tersedia","Membuka keran lain agar air cepat habis","Menunggu sampai lantai penuh air"]'::jsonb,
  'Menutup keran agar air tidak terbuang sia-sia',
  'Air perlu digunakan seperlunya; menutup keran menghemat air bersih.',
  'PP-Y2-B04','mapped','Apply/Analyze','Menghemat penggunaan air','reviewed_pass','audit-pp-b04-challenge'
),
(
  'AUDIT-PP-B04-C03','PPK-4','Pendidikan Pancasila','MCQ','Challenge',
  'Di kelas tersedia botol minum isi ulang dan gelas sekali pakai. Jika ingin mengurangi sampah, pilihan yang paling baik adalah ...',
  '["Menggunakan botol minum isi ulang","Mengambil gelas baru setiap kali haus","Membuang botol minum setelah sekali pakai","Meminta teman membawa lebih banyak gelas plastik"]'::jsonb,
  'Menggunakan botol minum isi ulang',
  'Barang yang dapat digunakan berulang kali membantu mengurangi sampah sekali pakai.',
  'PP-Y2-B04','mapped','Apply/Analyze','Mengurangi sampah sekali pakai','reviewed_pass','audit-pp-b04-challenge'
),
(
  'AUDIT-PP-B04-C04','PPK-4','Pendidikan Pancasila','MCQ','Challenge',
  'Selokan dekat rumah tersumbat oleh daun dan bungkus plastik. Apa langkah yang paling tepat untuk mencegah genangan saat hujan?',
  '["Membersihkan sampah dengan aman dan tidak membuang sampah ke selokan","Menambah sampah agar air tertahan","Menutup selokan dengan papan","Mendorong semua sampah ke sungai"]'::jsonb,
  'Membersihkan sampah dengan aman dan tidak membuang sampah ke selokan',
  'Selokan yang bersih membantu air mengalir dan mengurangi risiko genangan.',
  'PP-Y2-B04','mapped','Apply/Analyze','Menjaga saluran air tetap bersih','reviewed_pass','audit-pp-b04-challenge'
),
(
  'AUDIT-PP-B04-C05','PPK-4','Pendidikan Pancasila','MCQ','Challenge',
  'Kelas membuat jadwal menyiram tanaman. Hari ini giliran Bima, tetapi ia tidak masuk sekolah. Apa yang sebaiknya dilakukan kelompok?',
  '["Membagi tugas sementara agar tanaman tetap dirawat lalu memperbarui jadwal","Membiarkan tanaman kering sampai Bima kembali","Menyalahkan Bima di depan kelas","Mencabut tanaman agar tidak perlu disiram"]'::jsonb,
  'Membagi tugas sementara agar tanaman tetap dirawat lalu memperbarui jadwal',
  'Tanggung jawab bersama berarti mencari solusi ketika ada anggota yang berhalangan.',
  'PP-Y2-B04','mapped','Apply/Analyze','Bertanggung jawab merawat tanaman bersama','reviewed_pass','audit-pp-b04-challenge'
),
(
  'AUDIT-PP-B04-C06','PPK-4','Pendidikan Pancasila','MCQ','Challenge',
  'Di taman sekolah ada sampah kulit pisang dan bungkus makanan. Cara memilah yang tepat adalah ...',
  '["Kulit pisang ke sampah organik dan bungkus makanan ke sampah anorganik","Keduanya dimasukkan ke selokan","Keduanya ditinggalkan di taman","Keduanya dibakar di halaman"]'::jsonb,
  'Kulit pisang ke sampah organik dan bungkus makanan ke sampah anorganik',
  'Sisa buah termasuk sampah organik, sedangkan bungkus makanan umumnya anorganik.',
  'PP-Y2-B04','mapped','Apply/Analyze','Membedakan sampah organik dan anorganik','reviewed_pass','audit-pp-b04-challenge'
),
(
  'AUDIT-PP-B04-C07','PPK-4','Pendidikan Pancasila','MCQ','Challenge',
  'Teman mengusulkan membakar daun kering dan plastik bersama-sama agar halaman cepat bersih. Apa tanggapan yang paling tepat?',
  '["Tidak membakar plastik; kumpulkan daun dan pilah sampah dengan cara aman","Setuju karena semua sampah boleh dibakar","Membakar lebih banyak agar cepat selesai","Melempar plastik ke sungai"]'::jsonb,
  'Tidak membakar plastik; kumpulkan daun dan pilah sampah dengan cara aman',
  'Membakar plastik dapat menghasilkan asap berbahaya; sampah harus dikelola dengan benar.',
  'PP-Y2-B04','mapped','Apply/Analyze','Memilih cara pengelolaan sampah yang aman','reviewed_pass','audit-pp-b04-challenge'
),
(
  'AUDIT-PP-B04-C08','PPK-4','Pendidikan Pancasila','MCQ','Challenge',
  'Setelah kegiatan menanam, tanah dan alat berkebun masih berserakan. Agar taman siap digunakan kembali, kelompok sebaiknya ...',
  '["Membersihkan alat, mengembalikan ke tempatnya, dan merapikan area","Meninggalkan alat di rumput","Menyembunyikan alat agar tidak dipakai","Menyuruh petugas mencari semua alat"]'::jsonb,
  'Membersihkan alat, mengembalikan ke tempatnya, dan merapikan area',
  'Merawat lingkungan juga berarti menjaga alat dan area yang digunakan bersama.',
  'PP-Y2-B04','mapped','Apply/Analyze','Merawat fasilitas dan area lingkungan bersama','reviewed_pass','audit-pp-b04-challenge'
),
(
  'AUDIT-PP-B04-C09','PPK-4','Pendidikan Pancasila','MCQ','Challenge',
  'Di rumah, lampu ruang kosong tetap menyala pada siang hari. Kebiasaan yang menunjukkan kepedulian terhadap lingkungan adalah ...',
  '["Mematikan lampu saat tidak diperlukan","Menyalakan semua lampu","Membiarkan lampu menyala sepanjang hari","Menutup jendela agar lampu harus terus dipakai"]'::jsonb,
  'Mematikan lampu saat tidak diperlukan',
  'Menghemat listrik membantu menggunakan energi secara bijak.',
  'PP-Y2-B04','mapped','Apply/Analyze','Menghemat energi di rumah','reviewed_pass','audit-pp-b04-challenge'
),
(
  'AUDIT-PP-B04-C10','PPK-4','Pendidikan Pancasila','MCQ','Challenge',
  'Warga melihat banyak sampah menumpuk di tepi sungai. Tindakan bersama yang paling tepat adalah ...',
  '["Mengajak warga membersihkan area dengan aman dan membuat kesepakatan tidak membuang sampah ke sungai","Memindahkan sampah ke halaman tetangga","Mendorong sampah ke bagian sungai yang lebih jauh","Menunggu sampai sungai meluap"]'::jsonb,
  'Mengajak warga membersihkan area dengan aman dan membuat kesepakatan tidak membuang sampah ke sungai',
  'Masalah lingkungan perlu diselesaikan bersama sekaligus mencegah penyebabnya berulang.',
  'PP-Y2-B04','mapped','Apply/Analyze','Bekerja sama mencegah pencemaran lingkungan','reviewed_pass','audit-pp-b04-challenge'
),
(
  'AUDIT-PP-B04-C11','PPK-4','Pendidikan Pancasila','MCQ','Challenge',
  'Saat piket, satu kelompok sudah menyapu tetapi masih ada sampah di bawah meja. Apa langkah terbaik sebelum kelas selesai dibersihkan?',
  '["Memeriksa kembali seluruh area dan membagi tugas untuk bagian yang terlewat","Langsung pulang karena lantai depan sudah bersih","Menyembunyikan sampah di bawah lemari","Menyalahkan kelompok lain tanpa memeriksa"]'::jsonb,
  'Memeriksa kembali seluruh area dan membagi tugas untuk bagian yang terlewat',
  'Piket yang bertanggung jawab memastikan seluruh area bersih, bukan hanya bagian yang terlihat.',
  'PP-Y2-B04','mapped','Apply/Analyze','Memeriksa hasil kerja dan bertanggung jawab','reviewed_pass','audit-pp-b04-challenge'
)
on conflict (id) do nothing;
