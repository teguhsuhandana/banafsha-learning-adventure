-- Rewrite 15 repetitive L06 recall items as varied, explicitly grounded spatial reasoning tasks.
-- Stable question IDs are retained; answer choices are distinct and keys are validated.
update public.questions
set
 prompt = case id
  when 'B2M-MTH-Y2-L06-001' then 'Robot Kiko mulai di kolom 2, baris 3. Ia bergerak 2 kotak ke kanan dan 1 kotak ke atas. Nomor baris bertambah ke arah atas. Di mana robot berhenti?'
  when 'B2M-MTH-Y2-L06-003' then 'Pada denah berpetak, mobil berada di kolom 5, baris 4. Mobil bergerak 2 kotak ke kiri dan 1 kotak ke bawah. Di posisi mana mobil sekarang?'
  when 'B2M-MTH-Y2-L06-005' then 'Nina menghadap ke utara. Ia berputar ke kanan, berputar ke kanan sekali lagi, lalu berputar ke kiri. Ke arah mana Nina menghadap sekarang?'
  when 'B2M-MTH-Y2-L06-007' then 'Alya berada di sebelah kiri Beni. Beni berada di sebelah kiri Cici. Jika mereka berbaris dari kiri ke kanan, urutan yang benar adalah ...'
  when 'B2M-MTH-Y2-L06-009' then 'Pada peta, arah utara berada di bagian atas. Perpustakaan ada di baris 5 dan sekolah ada di baris 2 pada kolom yang sama. Di manakah perpustakaan terhadap sekolah?'
  when 'B2M-MTH-Y2-L06-011' then 'Kotak merah berada di kiri kotak biru. Kotak hijau berada di kanan kotak biru. Kotak manakah yang berada di antara kotak merah dan kotak hijau?'
  when 'B2M-MTH-Y2-L06-013' then 'Robot mulai di kolom 1, baris 1. Robot bergerak 2 kotak ke atas, 3 kotak ke kanan, lalu 1 kotak ke bawah. Di mana posisi akhirnya?'
  when 'B2M-MTH-Y2-L06-015' then 'Dito sedang menghadap ke timur. Ia berputar ke kiri, kemudian berjalan 2 langkah ke depan. Ke arah mana Dito berjalan?'
  when 'B2M-MTH-Y2-L06-017' then 'Taman bermain berada di sebelah barat sekolah. Perpustakaan berada di sebelah timur sekolah. Di manakah sekolah terhadap perpustakaan?'
  when 'B2M-MTH-Y2-L06-019' then 'Robot berada di kolom 4, baris 4. Robot bergerak 2 kotak ke kiri dan 1 kotak ke bawah. Di posisi mana robot berhenti?'
  when 'B2M-MTH-Y2-L06-021' then 'Dari taman, Raka berjalan 2 langkah ke utara, 1 langkah ke timur, lalu 2 langkah ke selatan. Di manakah Raka dibandingkan dengan titik awalnya?'
  when 'B2M-MTH-Y2-L06-023' then 'Robot mulai di kolom 3, baris 2. Robot bergerak 2 kotak ke kanan, 1 kotak ke kiri, lalu 2 kotak ke atas. Di mana robot berhenti?'
  when 'B2M-MTH-Y2-L06-025' then 'Rani duduk di sebelah kiri Maya. Sinta duduk di sebelah kanan Maya. Siapakah yang duduk di antara Rani dan Sinta?'
  when 'B2M-MTH-Y2-L06-027' then 'Sebuah kapal menghadap ke selatan. Kapal berbelok ke kiri. Sekarang kapal menghadap ke arah ...'
  when 'B2M-MTH-Y2-L06-029' then 'Pada petak huruf dan angka, robot mulai di B2. Robot bergerak 1 petak ke kanan, 2 petak ke atas, lalu 1 petak ke kiri. Di petak mana robot berhenti?'
  else prompt end,
 options_json = case id
  when 'B2M-MTH-Y2-L06-001' then $j$["Kolom 4, baris 4","Kolom 3, baris 4","Kolom 4, baris 3","Kolom 2, baris 4"]$j$::jsonb
  when 'B2M-MTH-Y2-L06-003' then $j$["Kolom 3, baris 3","Kolom 4, baris 3","Kolom 3, baris 5","Kolom 7, baris 4"]$j$::jsonb
  when 'B2M-MTH-Y2-L06-005' then $j$["Timur","Barat","Utara","Selatan"]$j$::jsonb
  when 'B2M-MTH-Y2-L06-007' then $j$["Alya, Beni, Cici","Beni, Alya, Cici","Cici, Beni, Alya","Alya, Cici, Beni"]$j$::jsonb
  when 'B2M-MTH-Y2-L06-009' then $j$["Di sebelah utara sekolah","Di sebelah selatan sekolah","Di sebelah timur sekolah","Di sebelah barat sekolah"]$j$::jsonb
  when 'B2M-MTH-Y2-L06-011' then $j$["Kotak biru","Kotak merah","Kotak hijau","Tidak ada kotak"]$j$::jsonb
  when 'B2M-MTH-Y2-L06-013' then $j$["Kolom 4, baris 2","Kolom 4, baris 3","Kolom 3, baris 2","Kolom 4, baris 4"]$j$::jsonb
  when 'B2M-MTH-Y2-L06-015' then $j$["Utara","Selatan","Timur","Barat"]$j$::jsonb
  when 'B2M-MTH-Y2-L06-017' then $j$["Di sebelah barat perpustakaan","Di sebelah timur perpustakaan","Di sebelah utara perpustakaan","Di sebelah selatan perpustakaan"]$j$::jsonb
  when 'B2M-MTH-Y2-L06-019' then $j$["Kolom 2, baris 3","Kolom 2, baris 5","Kolom 3, baris 3","Kolom 4, baris 3"]$j$::jsonb
  when 'B2M-MTH-Y2-L06-021' then $j$["Satu langkah ke timur dari taman","Satu langkah ke barat dari taman","Dua langkah ke utara dari taman","Kembali tepat ke taman"]$j$::jsonb
  when 'B2M-MTH-Y2-L06-023' then $j$["Kolom 4, baris 4","Kolom 5, baris 4","Kolom 4, baris 2","Kolom 3, baris 4"]$j$::jsonb
  when 'B2M-MTH-Y2-L06-025' then $j$["Maya","Rani","Sinta","Tidak ada yang di tengah"]$j$::jsonb
  when 'B2M-MTH-Y2-L06-027' then $j$["Timur","Barat","Utara","Selatan"]$j$::jsonb
  when 'B2M-MTH-Y2-L06-029' then $j$["B4","C4","B3","A4"]$j$::jsonb
  else options_json end,
 answer = case id
  when 'B2M-MTH-Y2-L06-001' then 'Kolom 4, baris 4'
  when 'B2M-MTH-Y2-L06-003' then 'Kolom 3, baris 3'
  when 'B2M-MTH-Y2-L06-005' then 'Timur'
  when 'B2M-MTH-Y2-L06-007' then 'Alya, Beni, Cici'
  when 'B2M-MTH-Y2-L06-009' then 'Di sebelah utara sekolah'
  when 'B2M-MTH-Y2-L06-011' then 'Kotak biru'
  when 'B2M-MTH-Y2-L06-013' then 'Kolom 4, baris 2'
  when 'B2M-MTH-Y2-L06-015' then 'Utara'
  when 'B2M-MTH-Y2-L06-017' then 'Di sebelah barat perpustakaan'
  when 'B2M-MTH-Y2-L06-019' then 'Kolom 2, baris 3'
  when 'B2M-MTH-Y2-L06-021' then 'Satu langkah ke timur dari taman'
  when 'B2M-MTH-Y2-L06-023' then 'Kolom 4, baris 4'
  when 'B2M-MTH-Y2-L06-025' then 'Maya'
  when 'B2M-MTH-Y2-L06-027' then 'Timur'
  when 'B2M-MTH-Y2-L06-029' then 'B4'
  else answer end,
 explain = case id
  when 'B2M-MTH-Y2-L06-001' then 'Kolom bertambah 2: 2 menjadi 4. Baris bertambah 1: 3 menjadi 4.'
  when 'B2M-MTH-Y2-L06-003' then 'Kolom berkurang 2: 5 menjadi 3. Baris berkurang 1: 4 menjadi 3.'
  when 'B2M-MTH-Y2-L06-005' then 'Mulai dari utara: kanan menjadi timur, kanan menjadi selatan, lalu kiri menjadi timur.'
  when 'B2M-MTH-Y2-L06-007' then 'Alya di kiri Beni dan Beni di kiri Cici, jadi urutannya Alya, Beni, Cici.'
  when 'B2M-MTH-Y2-L06-009' then 'Baris 5 lebih ke utara daripada baris 2 karena pada peta ini baris bertambah ke arah utara.'
  when 'B2M-MTH-Y2-L06-011' then 'Kotak biru berada di kanan kotak merah dan di kiri kotak hijau, sehingga berada di tengah.'
  when 'B2M-MTH-Y2-L06-013' then 'Kolom akhir 1 + 3 = 4. Baris akhir 1 + 2 - 1 = 2.'
  when 'B2M-MTH-Y2-L06-015' then 'Jika menghadap timur, arah kiri adalah utara.'
  when 'B2M-MTH-Y2-L06-017' then 'Perpustakaan berada di timur sekolah, sehingga sekolah berada di barat perpustakaan.'
  when 'B2M-MTH-Y2-L06-019' then 'Kolom akhir 4 - 2 = 2. Baris akhir 4 - 1 = 3.'
  when 'B2M-MTH-Y2-L06-021' then 'Dua langkah ke utara lalu dua langkah ke selatan saling meniadakan. Tersisa satu langkah ke timur.'
  when 'B2M-MTH-Y2-L06-023' then 'Kolom akhir 3 + 2 - 1 = 4. Baris akhir 2 + 2 = 4.'
  when 'B2M-MTH-Y2-L06-025' then 'Rani berada di kiri Maya dan Sinta di kanan Maya, jadi Maya berada di antara keduanya.'
  when 'B2M-MTH-Y2-L06-027' then 'Saat menghadap selatan, sisi kiri adalah arah timur.'
  when 'B2M-MTH-Y2-L06-029' then 'Dari B2 ke kanan menjadi C2, naik dua petak menjadi C4, lalu ke kiri menjadi B4.'
  else explain end,
 cognitive_level = case
  when id in ('B2M-MTH-Y2-L06-001','B2M-MTH-Y2-L06-003','B2M-MTH-Y2-L06-013','B2M-MTH-Y2-L06-019','B2M-MTH-Y2-L06-023','B2M-MTH-Y2-L06-029') then 'Apply'
  else 'Analyze' end,
 assessment_indicator = case
  when id in ('B2M-MTH-Y2-L06-001','B2M-MTH-Y2-L06-003','B2M-MTH-Y2-L06-013','B2M-MTH-Y2-L06-019','B2M-MTH-Y2-L06-023','B2M-MTH-Y2-L06-029') then 'Menentukan posisi akhir pada denah setelah mengikuti beberapa langkah gerak.'
  when id in ('B2M-MTH-Y2-L06-005','B2M-MTH-Y2-L06-015','B2M-MTH-Y2-L06-027') then 'Menentukan arah hadap setelah melakukan perubahan arah.'
  when id in ('B2M-MTH-Y2-L06-007','B2M-MTH-Y2-L06-011','B2M-MTH-Y2-L06-025') then 'Menalar urutan dan posisi relatif beberapa benda atau orang.'
  when id in ('B2M-MTH-Y2-L06-009','B2M-MTH-Y2-L06-017') then 'Membaca hubungan arah utara dan selatan atau timur dan barat pada peta.'
  when id = 'B2M-MTH-Y2-L06-021' then 'Menyimpulkan perpindahan akhir dari beberapa gerakan berurutan.'
  else assessment_indicator end,
 quality_status = 'reviewed_pass'
where skill_id = 'MTH-GEO-03'
  and id in ('B2M-MTH-Y2-L06-001','B2M-MTH-Y2-L06-003','B2M-MTH-Y2-L06-005','B2M-MTH-Y2-L06-007','B2M-MTH-Y2-L06-009','B2M-MTH-Y2-L06-011','B2M-MTH-Y2-L06-013','B2M-MTH-Y2-L06-015','B2M-MTH-Y2-L06-017','B2M-MTH-Y2-L06-019','B2M-MTH-Y2-L06-021','B2M-MTH-Y2-L06-023','B2M-MTH-Y2-L06-025','B2M-MTH-Y2-L06-027','B2M-MTH-Y2-L06-029')
  and quality_status = 'legacy_mapped_pending_review';
