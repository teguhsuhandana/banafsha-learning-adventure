-- Improve five L08 items that were too concentrated on the one-step successor pattern.
update public.questions
set
 prompt = case id
  when 'B2M-MTH-Y2-L08-004' then 'Ada membuat 5 ikat sedotan. Setiap ikat berisi 10 sedotan. Ia masih memiliki 3 sedotan lepas. Berapa jumlah sedotan Ada?'
  when 'B2M-MTH-Y2-L08-024' then 'Urutkan bilangan 63, 68, dan 60 dari yang terkecil ke yang terbesar.'
  when 'B2M-MTH-Y2-L08-044' then 'Sebuah bilangan terdiri dari 7 puluhan dan 3 satuan. Bilangan itu adalah ...'
  when 'B2M-MTH-Y2-L08-064' then 'Di kotak ada 8 kelompok kancing. Setiap kelompok berisi 10 kancing. Ada 3 kancing di luar kelompok. Berapa semuanya?'
  when 'B2M-MTH-Y2-L08-096' then 'Perpustakaan memiliki 89 buku cerita. Sekolah menambah 10 buku lagi. Berapa jumlah buku sekarang?'
  else prompt end,
 options_json = case id
  when 'B2M-MTH-Y2-L08-004' then $j$["53","35","50","58"]$j$::jsonb
  when 'B2M-MTH-Y2-L08-024' then $j$["60, 63, 68","63, 60, 68","68, 63, 60","60, 68, 63"]$j$::jsonb
  when 'B2M-MTH-Y2-L08-044' then $j$["37","73","70","83"]$j$::jsonb
  when 'B2M-MTH-Y2-L08-064' then $j$["83","38","80","86"]$j$::jsonb
  when 'B2M-MTH-Y2-L08-096' then $j$["99","89","90","100"]$j$::jsonb
  else options_json end,
 answer = case id
  when 'B2M-MTH-Y2-L08-004' then '53'
  when 'B2M-MTH-Y2-L08-024' then '60, 63, 68'
  when 'B2M-MTH-Y2-L08-044' then '73'
  when 'B2M-MTH-Y2-L08-064' then '83'
  when 'B2M-MTH-Y2-L08-096' then '99'
  else answer end,
 explain = case id
  when 'B2M-MTH-Y2-L08-004' then 'Lima ikat berisi 5 × 10 = 50 sedotan. Tambahkan 3 sedotan lepas: 50 + 3 = 53.'
  when 'B2M-MTH-Y2-L08-024' then 'Enam puluh lebih kecil daripada 63, dan 63 lebih kecil daripada 68. Jadi urutannya 60, 63, 68.'
  when 'B2M-MTH-Y2-L08-044' then 'Tujuh puluhan bernilai 70 dan tiga satuan bernilai 3. Jadi 70 + 3 = 73.'
  when 'B2M-MTH-Y2-L08-064' then 'Delapan kelompok sepuluh berisi 80 kancing. Tambahkan 3 kancing: 80 + 3 = 83.'
  when 'B2M-MTH-Y2-L08-096' then 'Menambah 10 berarti menambah satu puluhan. 89 + 10 = 99.'
  else explain end,
 cognitive_level = case
  when id in ('B2M-MTH-Y2-L08-004','B2M-MTH-Y2-L08-064','B2M-MTH-Y2-L08-096') then 'Apply'
  when id in ('B2M-MTH-Y2-L08-024','B2M-MTH-Y2-L08-044') then 'Understand'
  else cognitive_level end,
 assessment_indicator = case
  when id in ('B2M-MTH-Y2-L08-004','B2M-MTH-Y2-L08-064') then 'Menggabungkan kelompok puluhan dan satuan lepas untuk menentukan jumlah.'
  when id = 'B2M-MTH-Y2-L08-024' then 'Mengurutkan tiga bilangan dua angka dari terkecil ke terbesar.'
  when id = 'B2M-MTH-Y2-L08-044' then 'Membentuk bilangan dari nilai tempat puluhan dan satuan.'
  when id = 'B2M-MTH-Y2-L08-096' then 'Menambahkan satu puluhan pada bilangan dua angka.'
  else assessment_indicator end
where skill_id = 'MTH-NUM-07'
  and id in ('B2M-MTH-Y2-L08-004','B2M-MTH-Y2-L08-024','B2M-MTH-Y2-L08-044','B2M-MTH-Y2-L08-064','B2M-MTH-Y2-L08-096')
  and quality_status = 'reviewed_pass';

-- Replace generic explanations and broad indicators in the 20 reviewed L08 core items.
update public.questions
set
 explain = case id
  when 'BNA-G2-L08-N07-01' then 'Lima puluh adalah 50 dan delapan satuan adalah 8. Jadi 50 + 8 = 58.'
  when 'BNA-G2-L08-N07-02' then 'Angka 73 terdiri dari 7 puluhan dan 3 satuan. Nama bilangannya adalah tujuh puluh tiga.'
  when 'BNA-G2-L08-N07-03' then 'Enam puluh empat berarti 6 puluhan (60) dan 4 satuan. Lambangnya 64.'
  when 'BNA-G2-L08-N07-04' then 'Setelah 89 adalah 90. Satuannya berubah dari 9 menjadi 0 dan puluhannya bertambah satu.'
  when 'BNA-G2-L08-N07-05' then 'Bilangan tepat sebelum 100 adalah 99.'
  when 'BNA-G2-L08-N07-06' then 'Enam puluhan bernilai 60. Tambahkan dua satuan: 60 + 2 = 62.'
  when 'BNA-G2-L08-N07-07' then 'Sembilan puluh satu ditulis 91: angka 9 menunjukkan puluhan dan angka 1 menunjukkan satuan.'
  when 'BNA-G2-L08-N07-08' then 'Hitung maju tiga langkah setelah 76: 77, 78, lalu 79.'
  when 'BNA-G2-L08-N07-09' then 'Lima puluhan bernilai 50. Tambahkan 9 satuan: 50 + 9 = 59.'
  when 'BNA-G2-L08-N07-10' then 'Angka 80 memiliki 8 puluhan dan 0 satuan. Dibaca delapan puluh.'
  when 'BNA-G2-L08-N07-11' then 'Setelah 95 adalah 96, kemudian 97. Jadi angka yang hilang adalah 96.'
  when 'BNA-G2-L08-N07-12' then 'Tujuh puluh enam terdiri dari 70 dan 6. Lambang bilangannya adalah 76.'
  when 'BNA-G2-L08-N07-13' then 'Untuk membentuk bilangan terbesar, letakkan angka yang lebih besar (8) di tempat puluhan. Hasilnya 85.'
  when 'BNA-G2-L08-N07-14' then 'Urutan bilangan di sekitar 69 adalah 68, 69, 70. Jadi 69 berada di antaranya.'
  when 'BNA-G2-L08-N07-15' then 'Sembilan puluhan dan empat satuan membentuk 94. Tambahkan satu menjadi 95.'
  when 'BNA-G2-L08-N07-16' then 'Nama “delapan puluh tujuh” menunjukkan 8 puluhan dan 7 satuan, sehingga lambangnya 87.'
  when 'BNA-G2-L08-N07-17' then 'Tujuh puluh berarti tujuh kelompok sepuluh dan tidak ada satuan. Lambangnya 70.'
  when 'BNA-G2-L08-N07-18' then 'Pada 56, angka 5 menempati tempat puluhan dan angka 6 menempati tempat satuan.'
  when 'BNA-G2-L08-N07-19' then 'Bilangan di antara 82 dan 84 adalah 83.'
  when 'BNA-G2-L08-N07-20' then 'Enam puluh sembilan terdiri dari 6 puluhan dan 9 satuan. Lambangnya 69.'
  else explain end,
 assessment_indicator = case
  when id in ('BNA-G2-L08-N07-01','BNA-G2-L08-N07-02','BNA-G2-L08-N07-03','BNA-G2-L08-N07-07','BNA-G2-L08-N07-10','BNA-G2-L08-N07-12','BNA-G2-L08-N07-16','BNA-G2-L08-N07-17','BNA-G2-L08-N07-20') then 'Membaca dan menulis bilangan dua angka dalam rentang 51–100.'
  when id in ('BNA-G2-L08-N07-06','BNA-G2-L08-N07-09','BNA-G2-L08-N07-18') then 'Mengurai bilangan dua angka menjadi puluhan dan satuan.'
  when id in ('BNA-G2-L08-N07-04','BNA-G2-L08-N07-05','BNA-G2-L08-N07-08','BNA-G2-L08-N07-11','BNA-G2-L08-N07-14','BNA-G2-L08-N07-19') then 'Menentukan urutan, bilangan sebelum, sesudah, atau di antara bilangan dua angka.'
  when id = 'BNA-G2-L08-N07-13' then 'Menyusun bilangan terbesar dari dua angka tanpa pengulangan.'
  when id = 'BNA-G2-L08-N07-15' then 'Menambahkan satu satuan pada bilangan dengan nilai tempat puluhan dan satuan.'
  else assessment_indicator end
where skill_id = 'MTH-NUM-07'
  and id between 'BNA-G2-L08-N07-01' and 'BNA-G2-L08-N07-20'
  and quality_status = 'reviewed_pass';
