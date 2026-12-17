-- Round 2: deterministic semantic corrections found during item-level audit.
-- Production changes were applied on 2026-12-17; this file records the repeatable migration.

begin;

-- Phonics: move CVC decoding/segmentation out of grapheme-introduction sets.
update public.questions
set curriculum_unit_id='ENG-PHO-U05',
    curriculum_unit_link_type='mapped',
    skill_id='ENG-PHO-05',
    assessment_indicator='Membaca dan menganalisis kata CVC dengan menggabungkan bunyi awal, vokal, dan bunyi akhir.'
where id in (
 'B2E-ENG-PHO-U02-005','B2E-ENG-PHO-U02-006',
 'B2E-ENG-PHO-U02-015','B2E-ENG-PHO-U02-016',
 'B2E-ENG-PHO-U02-025','B2E-ENG-PHO-U02-026',
 'B2E-ENG-PHO-U02-035','B2E-ENG-PHO-U02-036',
 'B2E-ENG-PHO-U02-045','B2E-ENG-PHO-U02-046',
 'B2E-ENG-PHO-U02-055','B2E-ENG-PHO-U02-056',
 'B2E-ENG-PHO-U02-065','B2E-ENG-PHO-U02-066',
 'B2E-ENG-PHO-U02-075','B2E-ENG-PHO-U02-076',
 'B2E-ENG-PHO-U02-085','B2E-ENG-PHO-U02-086',
 'B2E-ENG-PHO-U02-095','B2E-ENG-PHO-U02-096',
 'B2E-ENG-PHO-U02-002','B2E-ENG-PHO-U02-012',
 'B2E-ENG-PHO-U02-022','B2E-ENG-PHO-U02-032',
 'B2E-ENG-PHO-U02-042','B2E-ENG-PHO-U02-052',
 'B2E-ENG-PHO-U02-062','B2E-ENG-PHO-U02-072',
 'B2E-ENG-PHO-U02-082','B2E-ENG-PHO-U02-092',
 'B2E-ENG-PHO-U03-012','B2E-ENG-PHO-U03-015','B2E-ENG-PHO-U03-016',
 'B2E-ENG-PHO-U03-042','B2E-ENG-PHO-U03-046',
 'B2E-ENG-PHO-U03-052','B2E-ENG-PHO-U03-055','B2E-ENG-PHO-U03-056',
 'B2E-ENG-PHO-U03-062','B2E-ENG-PHO-U03-066',
 'B2E-ENG-PHO-U03-082','B2E-ENG-PHO-U03-086'
);

-- Phonics 6: make these actual initial-sound items, not final-sound items.
update public.questions set curriculum_unit_id='ENG-PHO-U06',curriculum_unit_link_type='mapped',skill_id='ENG-PHO-06',
 prompt='Which letter represents the first sound in "apple"?',options_json='["a","p","s","t"]'::jsonb,answer='a',
 explain='The word "apple" begins with the /a/ sound, represented by the letter a.',
 assessment_indicator='Mengidentifikasi huruf yang mewakili bunyi awal kata.'
where id='B2E-ENG-PHO-U06-002';
update public.questions set curriculum_unit_id='ENG-PHO-U06',curriculum_unit_link_type='mapped',skill_id='ENG-PHO-06',
 prompt='Which letter represents the first sound in "ball"?',options_json='["b","a","l","t"]'::jsonb,answer='b',
 explain='The word "ball" begins with the /b/ sound, represented by the letter b.',
 assessment_indicator='Mengidentifikasi huruf yang mewakili bunyi awal kata.'
where id='B2E-ENG-PHO-U06-012';
update public.questions set curriculum_unit_id='ENG-PHO-U06',curriculum_unit_link_type='mapped',skill_id='ENG-PHO-06',
 prompt='Which letter represents the first sound in "cat"?',options_json='["c","a","t","p"]'::jsonb,answer='c',
 explain='The word "cat" begins with the /k/ sound, represented by the letter c.',
 assessment_indicator='Mengidentifikasi huruf yang mewakili bunyi awal kata.'
where id='B2E-ENG-PHO-U06-022';
update public.questions set curriculum_unit_id='ENG-PHO-U06',curriculum_unit_link_type='mapped',skill_id='ENG-PHO-06',
 prompt='Which letter represents the first sound in "egg"?',options_json='["e","g","t","p"]'::jsonb,answer='e',
 explain='The word "egg" begins with the /e/ sound, represented by the letter e.',
 assessment_indicator='Mengidentifikasi huruf yang mewakili bunyi awal kata.'
where id='B2E-ENG-PHO-U06-042';
update public.questions set curriculum_unit_id='ENG-PHO-U06',curriculum_unit_link_type='mapped',skill_id='ENG-PHO-06',
 prompt='Which letter represents the first sound in "fish"?',options_json='["f","i","s","h"]'::jsonb,answer='f',
 explain='The word "fish" begins with the /f/ sound, represented by the letter f.',
 assessment_indicator='Mengidentifikasi huruf yang mewakili bunyi awal kata.'
where id='B2E-ENG-PHO-U06-052';
update public.questions set curriculum_unit_id='ENG-PHO-U06',curriculum_unit_link_type='mapped',skill_id='ENG-PHO-06',
 prompt='Which letter represents the first sound in "goat"?',options_json='["g","o","a","t"]'::jsonb,answer='g',
 explain='The word "goat" begins with the /g/ sound, represented by the letter g.',
 assessment_indicator='Mengidentifikasi huruf yang mewakili bunyi awal kata.'
where id='B2E-ENG-PHO-U06-062';
update public.questions set curriculum_unit_id='ENG-PHO-U06',curriculum_unit_link_type='mapped',skill_id='ENG-PHO-06',
 prompt='Which letter represents the first sound in "hat"?',options_json='["h","a","t","p"]'::jsonb,answer='h',
 explain='The word "hat" begins with the /h/ sound, represented by the letter h.',
 assessment_indicator='Mengidentifikasi huruf yang mewakili bunyi awal kata.'
where id='B2E-ENG-PHO-U06-072';
update public.questions set curriculum_unit_id='ENG-PHO-U06',curriculum_unit_link_type='mapped',skill_id='ENG-PHO-06',
 prompt='Which letter represents the first sound in "ink"?',options_json='["i","n","k","s"]'::jsonb,answer='i',
 explain='The word "ink" begins with the /i/ sound, represented by the letter i.',
 assessment_indicator='Mengidentifikasi huruf yang mewakili bunyi awal kata.'
where id='B2E-ENG-PHO-U06-082';
update public.questions set curriculum_unit_id='ENG-PHO-U06',curriculum_unit_link_type='mapped',skill_id='ENG-PHO-06',
 prompt='Which letter represents the first sound in "jam"?',options_json='["j","a","m","t"]'::jsonb,answer='j',
 explain='The word "jam" begins with the /j/ sound, represented by the letter j.',
 assessment_indicator='Mengidentifikasi huruf yang mewakili bunyi awal kata.'
where id='B2E-ENG-PHO-U06-092';

-- Correct an invalid phonics word and remove implied audio where no audio is supplied.
update public.questions set prompt='Which word begins with the /a/ sound?',options_json='["apple","ball","cat","dog"]'::jsonb,
 answer='apple',explain='The word "apple" begins with the /a/ sound.',assessment_indicator='Mengidentifikasi bunyi awal kata.'
where id='B2E-ENG-PHO-U06-005';
update public.questions set prompt='Blend the written sounds /f/ /a/ /n/. Which word do they make?'
where id='BATCH-ENG-PHO4-20261217-001';
update public.questions set prompt='Read the word "sun". Which sound is at the end of the word?'
where id='BNA-ENG-PHO4-20261217-007';
update public.questions set prompt='Read the word "rabbit". Which sound is at the beginning of the word?'
where id='BATCH-ENG-PHO6-20261217-002';

-- Repair awkward contexts and duplicate scenarios.
update public.questions set prompt='Saat belajar tentang cuaca, keadaan udara pada suatu waktu disebut ...' where id='B2IP-IPAS-Y2-U05-081';
update public.questions set prompt='Pada siang hari, matahari membantu memberi ...' where id='B2IP-IPAS-Y2-U05-082';
update public.questions set prompt='Saat malam hari, langit biasanya lebih ...' where id='B2IP-IPAS-Y2-U05-083';
update public.questions set prompt='Awan gelap dan udara mendung dapat menjadi tanda ...' where id='B2IP-IPAS-Y2-U05-084';
update public.questions set prompt='Angin adalah ...' where id='B2IP-IPAS-Y2-U05-085';
update public.questions set prompt='Jika langit mendung sebelum pulang sekolah, Iman sebaiknya membawa ...' where id='B2IP-IPAS-Y2-U05-086';
update public.questions set prompt='Panas matahari dapat membantu ...' where id='B2IP-IPAS-Y2-U05-087';
update public.questions set prompt='Dalam siklus air, air hujan berasal dari ...' where id='B2IP-IPAS-Y2-U05-088';
update public.questions set prompt='Saat cuaca sangat panas, tindakan yang baik adalah ...' where id='B2IP-IPAS-Y2-U05-089';
update public.questions set prompt='Mengapa kita perlu mengamati cuaca sebelum beraktivitas?' where id='B2IP-IPAS-Y2-U05-090';

update public.questions set prompt='Setelah bermain di halaman sekolah, Eka melihat mainan berserakan. Kewajibannya adalah ...'
where id='B2PP-PP-Y2-B01-044';
update public.questions set prompt='Ada 8 pensil warna yang akan dibagikan sama rata kepada 4 teman. Sikap adil adalah ...'
where id='B2PP-PP-Y2-B02-015';
update public.questions set prompt='Gita melihat sampah di halaman tempat bermain. Tindakan yang tepat adalah ...'
where id='B2PP-PP-Y2-B04-061';
update public.questions
set prompt='Dalam kerja kelompok, dua anak memiliki ide gambar yang berbeda. Apa langkah terbaik sebelum kelompok memilih satu ide?',
    options_json='["Mendengarkan alasan masing-masing lalu bermusyawarah","Memilih ide sendiri tanpa mendengar teman","Mengejek ide yang berbeda","Tidak memberi kesempatan teman berbicara"]'::jsonb,
    answer='Mendengarkan alasan masing-masing lalu bermusyawarah',
    explain='Musyawarah dimulai dengan mendengarkan alasan dan menghargai pendapat setiap anggota.'
where id='QA14-PPK-051';

update public.questions set quality_status='duplicate_candidate',duplicate_of='B2PP-PP-Y2-B02-007'
where id in ('B2PP-PP-Y2-B02-017','B2PP-PP-Y2-B02-027','B2PP-PP-Y2-B02-037','B2PP-PP-Y2-B02-047','B2PP-PP-Y2-B02-057','B2PP-PP-Y2-B02-067','B2PP-PP-Y2-B02-077','B2PP-PP-Y2-B02-087','B2PP-PP-Y2-B02-097')
and quality_status='reviewed_pass';
update public.questions set quality_status='duplicate_candidate',duplicate_of='B2PP-PP-Y2-B02-010'
where id in ('B2PP-PP-Y2-B02-020','B2PP-PP-Y2-B02-030','B2PP-PP-Y2-B02-040','B2PP-PP-Y2-B02-050','B2PP-PP-Y2-B02-060','B2PP-PP-Y2-B02-070','B2PP-PP-Y2-B02-080','B2PP-PP-Y2-B02-090','B2PP-PP-Y2-B02-100')
and quality_status='reviewed_pass';
update public.questions set prompt='Alya dan temannya berbeda pendapat saat memilih permainan. Apa yang sebaiknya dilakukan Alya?'
where id='B2PP-PP-Y2-B02-010';

update public.questions set prompt='Bunyi gong biasanya terdengar ...',explain='Gong umumnya menghasilkan bunyi yang keras.'
where id='B2SBD-SBD-Y2-U04-039';

-- Repair math ambiguity and English-only wording in the Indonesian Mathematics track.
update public.questions set prompt='Ada 20 bola yang dibagi sama rata ke 4 kotak, sehingga setiap kotak berisi 5 bola. Tiga bola dari satu kotak diambil dan diletakkan di luar kotak. Berapa bola yang masih ada di kotak itu?',
 explain='Setiap kotak berisi 5 bola. Setelah 3 bola diambil dari satu kotak, tersisa 2 bola di kotak tersebut.'
where id='BNA-MTH-MUL70-068';
update public.questions set prompt='Pita pertama dibagi menjadi 6 bagian sama panjang. Dito mewarnai 2 bagian. Pita kedua sama panjang, tetapi dibagi menjadi 3 bagian sama panjang. Pecahan manakah pada pita kedua yang menunjukkan panjang yang sama dengan bagian berwarna pada pita pertama?'
where id='BATCH-MTH-SGM204-20261217-010';
update public.questions set prompt='Satu kue dibagi menjadi 2 bagian sama besar. Kedua bagian diambil. Jika pecahan ditulis dengan penyebut 2, seluruh kue adalah ...'
where id='BATCH-MTH-SGM204-20261217-003';
update public.questions set prompt='Sebuah tabung karton memiliki dua ujung berbentuk lingkaran. Bangun ruang apakah yang paling sesuai dengan deskripsi tersebut?',
 options_json='["tabung","balok","bola","limas"]'::jsonb,answer='tabung',
 explain='Tabung memiliki dua bidang alas dan tutup berbentuk lingkaran.'
where id='BNA-MTH-SHP73-014';
update public.questions set prompt='Apa satu sifat yang dimiliki kubus dan balok?',
 options_json='["Keduanya memiliki enam sisi berbentuk persegi.","Keduanya merupakan bangun ruang tiga dimensi.","Keduanya memiliki satu alas berbentuk lingkaran.","Keduanya tidak memiliki titik sudut."]'::jsonb,
 answer='Keduanya merupakan bangun ruang tiga dimensi.',
 explain='Kubus dan balok sama-sama merupakan bangun ruang tiga dimensi.'
where id='BNA-MTH-SHP73-017';

-- Standardize text-only coordinate tasks and explicitly define the row axis.
with raw as (
  select q.id,q.prompt,
    case when q.prompt ~* 'column'
      then regexp_match(q.prompt,'^([A-Za-z]+)''s robot starts.*column (\d+), row (\d+), moves (\d+) squares right, (\d+) squares left, then (\d+) squares up')
      else regexp_match(q.prompt,'^Kartu rute \d+: Robot ([A-Za-z0-9]+) mulai di kolom (\d+), baris (\d+)\. Robot bergerak (\d+) langkah ke (kanan|kiri), lalu (\d+) langkah ke atas')
    end as m
  from public.questions q
  where q.curriculum_unit_id='MTH-Y2-L06' and q.id like 'BNA-MTH-DIR68-%'
    and q.prompt not like 'Soal koordinat:%'
),
parsed as (
  select id,prompt,m[1] robot,m[2]::int col,m[3]::int row,
    case when prompt ~* 'column' then m[4]::int when m[5]='kanan' then m[4]::int else 0 end right_steps,
    case when prompt ~* 'column' then m[5]::int when m[5]='kiri' then m[4]::int else 0 end left_steps,
    m[6]::int up_steps
  from raw where m is not null
)
update public.questions q
set prompt=case
  when p.right_steps=0 then concat('Soal koordinat: Robot ',p.robot,' mulai di kolom ',p.col,', baris ',p.row,'. Pada soal ini, nomor baris bertambah ke arah atas. Robot bergerak ',p.left_steps,' langkah ke kiri, lalu ',p.up_steps,' langkah ke atas. Di kolom dan baris berapa robot berhenti?')
  when p.left_steps=0 then concat('Soal koordinat: Robot ',p.robot,' mulai di kolom ',p.col,', baris ',p.row,'. Pada soal ini, nomor baris bertambah ke arah atas. Robot bergerak ',p.right_steps,' langkah ke kanan, lalu ',p.up_steps,' langkah ke atas. Di kolom dan baris berapa robot berhenti?')
  else concat('Soal koordinat: Robot ',p.robot,' mulai di kolom ',p.col,', baris ',p.row,'. Pada soal ini, nomor baris bertambah ke arah atas. Robot bergerak ',p.right_steps,' langkah ke kanan, kemudian ',p.left_steps,' langkah ke kiri, lalu ',p.up_steps,' langkah ke atas. Di kolom dan baris berapa robot berhenti?')
end,
explain=case when q.explain ilike '%nomor baris bertambah ke arah atas%' then q.explain else q.explain || ' Pada soal ini, nomor baris bertambah ke arah atas.' end
from parsed p where q.id=p.id;

-- Deduplicate route variants using the actual coordinates and movement sequence.
with raw as (
 select q.id,q.prompt,
 case
  when q.prompt ilike '%kemudian%' then regexp_match(q.prompt,'^Soal koordinat: Robot ([A-Za-z0-9]+) mulai di kolom (\d+), baris (\d+)\. Pada soal ini, nomor baris bertambah ke arah atas\. Robot bergerak (\d+) langkah ke kanan, kemudian (\d+) langkah ke kiri, lalu (\d+) langkah ke atas')
  else regexp_match(q.prompt,'^Soal koordinat: Robot ([A-Za-z0-9]+) mulai di kolom (\d+), baris (\d+)\. Pada soal ini, nomor baris bertambah ke arah atas\. Robot bergerak (\d+) langkah ke (kanan|kiri), lalu (\d+) langkah ke atas')
 end m
 from public.questions q where q.curriculum_unit_id='MTH-Y2-L06' and q.id like 'BNA-MTH-DIR68-%'
),
parsed as (
 select id,concat(m[2],',',m[3],',',
  case when prompt ilike '%kemudian%' then m[4] when m[5]='kanan' then m[4] else '0' end,',',
  case when prompt ilike '%kemudian%' then m[5] when m[5]='kiri' then m[4] else '0' end,',',
  m[6]) route_key
 from raw where m is not null
),
canon as (
 select id,first_value(id) over(partition by route_key order by id) canonical_id from parsed
)
update public.questions q set quality_status='duplicate_candidate',duplicate_of=c.canonical_id
from canon c where q.id=c.id and q.id<>c.canonical_id and q.quality_status='reviewed_pass';

-- Correct answer-key errors found in user-flagged Mathematics questions.
update public.questions set options_json='["4","5","3","6"]'::jsonb,answer='4',
 explain='9 + 4 = 13, jadi bilangan yang harus ditambahkan adalah 4.'
where id='QA14-MTH-033';
update public.questions set options_json='["5","9","4","6"]'::jsonb,answer='5',
 explain='14 − 5 = 9, jadi bilangan yang tepat untuk mengisi kotak adalah 5.'
where id='QA14-MTH-043';
update public.questions set prompt='Dua kue berukuran sama besar. Kue pertama dibagi menjadi 2 bagian sama besar, sedangkan kue kedua dibagi menjadi 4 bagian sama besar. Potongan mana yang lebih besar: setengah atau seperempat?',
 explain='Jika ukuran kue utuh sama, satu dari dua bagian (setengah) lebih besar daripada satu dari empat bagian (seperempat).'
where id='QA14-MTH-067';

-- Remove 20 near-identical successor drills from the active bank, retaining five representatives.
update public.questions set quality_status='duplicate_candidate',duplicate_of='B2M-MTH-Y2-L08-004'
where id in ('B2M-MTH-Y2-L08-008','B2M-MTH-Y2-L08-012','B2M-MTH-Y2-L08-016','B2M-MTH-Y2-L08-020') and quality_status='reviewed_pass';
update public.questions set quality_status='duplicate_candidate',duplicate_of='B2M-MTH-Y2-L08-024'
where id in ('B2M-MTH-Y2-L08-028','B2M-MTH-Y2-L08-032','B2M-MTH-Y2-L08-036','B2M-MTH-Y2-L08-040') and quality_status='reviewed_pass';
update public.questions set quality_status='duplicate_candidate',duplicate_of='B2M-MTH-Y2-L08-044'
where id in ('B2M-MTH-Y2-L08-048','B2M-MTH-Y2-L08-052','B2M-MTH-Y2-L08-056','B2M-MTH-Y2-L08-060') and quality_status='reviewed_pass';
update public.questions set quality_status='duplicate_candidate',duplicate_of='B2M-MTH-Y2-L08-064'
where id in ('B2M-MTH-Y2-L08-068','B2M-MTH-Y2-L08-072','B2M-MTH-Y2-L08-076','B2M-MTH-Y2-L08-080') and quality_status='reviewed_pass';
update public.questions set quality_status='duplicate_candidate',duplicate_of='B2M-MTH-Y2-L08-096'
where id in ('B2M-MTH-Y2-L08-084','B2M-MTH-Y2-L08-088','B2M-MTH-Y2-L08-092','B2M-MTH-Y2-L08-100') and quality_status='reviewed_pass';

-- Correct misfiled English food vocabulary and unresolved family explanation placeholders.
update public.questions set curriculum_unit_id='ENG-Y2-U10',curriculum_unit_link_type='mapped',
 skill_id='ENG-S2-U10-01',assessment_indicator='Mengelompokkan kosakata makanan dan minuman berdasarkan kategorinya.'
where id='AI-1797208285757-11-0h7k';

update public.questions set explain='Rudi is Sari''s son, and Putri is Rudi''s daughter, so Putri is Sari''s granddaughter.' where id='BNA-ENG-FAM80-062';
update public.questions set explain='Rudi is Sari''s son, and Tono is Rudi''s daughter, so Tono is Sari''s granddaughter.' where id='BNA-ENG-FAM80-066';
update public.questions set explain='Rudi is Sari''s son, and Yuni is Rudi''s daughter, so Yuni is Sari''s granddaughter.' where id='BNA-ENG-FAM80-070';
update public.questions set explain='Rudi is Sari''s son, and Tari is Rudi''s daughter, so Tari is Sari''s granddaughter.' where id='BNA-ENG-FAM80-074';
update public.questions set explain='Rudi is Sari''s son, and Pia is Rudi''s daughter, so Pia is Sari''s granddaughter.' where id='BNA-ENG-FAM80-078';

update public.questions set prompt='Read: "The monkey is quiet. The cat is smart." Which animal is quiet?' where id='B2E-ENG-Y2-U08-020';
update public.questions set explain='The sentence names an elephant.' where id='B2E-ENG-Y2-U08-030';

-- Repair duplicate distractors in phonics.
update public.questions set options_json='["bet","bed","bad","pig"]'::jsonb where id='BNA-ENG-PHO4-200-036';
update public.questions set options_json='["big","pig","dig","bag"]'::jsonb where id='BNA-ENG-PHO4-200-037';
update public.questions set options_json='["pin","pig","pit","pan"]'::jsonb where id='BNA-ENG-PHO4-200-040';
update public.questions set options_json='["log","sun","bed","cat"]'::jsonb where id='BNA-ENG-PHO4-200-042';
update public.questions set options_json='["cup","sun","dog","cat"]'::jsonb where id='BNA-ENG-PHO4-200-046';

-- Correct the flagged English classroom items that had no image or clue.
update public.questions set prompt='Which English word means "meja belajar"?',explain='The English word for "meja belajar" is "desk".'
where id='AI-1797205593395-0-p25f';
update public.questions set prompt='Which English word means "papan tulis putih"?',explain='The English word for "papan tulis putih" is "whiteboard".'
where id='AI-1797205593395-2-8ofo';
update public.questions set prompt='Complete the phrase: This is an ___.',
 options_json='["eraser","pencil","desk","whiteboard"]'::jsonb,
 explain='Use "an" before a word that begins with a vowel sound. "Eraser" begins with a vowel sound.'
where id='AI-1797205593395-18-pxzy';
update public.questions set prompt='Complete the sentence: She ___ like melons.',
 explain='Use "doesn''t" with "she" in a negative sentence: "She doesn''t like melons."'
where id='B2E-ENG-Y2-U02-079';
update public.questions set prompt='Choose the grammatically correct sentence.',
 explain='The subject "she" takes the verb form "likes": "She likes pears."'
where id='B2E-ENG-Y2-U02-053';

-- Cambridge Listening prompts displayed their scripts on screen and had no audio.
-- Reclassify as reading comprehension; the Listening bank stays empty until genuine audio tasks exist.
update public.questions set curriculum_unit_id='CAM-ESL-S2-READ',curriculum_unit_link_type='mapped',
 skill_id='ENG-CAM-S2-READ',prompt='Read the instruction: "Put your book on the table." What should you do?',
 assessment_indicator='Memahami instruksi tertulis sederhana dan memilih tindakan yang sesuai.'
where id='BNA-ENG-CAM-S2-LIS-01';
update public.questions set curriculum_unit_id='CAM-ESL-S2-READ',curriculum_unit_link_type='mapped',
 skill_id='ENG-CAM-S2-READ',prompt='Read the message: "It is raining. Take your umbrella." What should you take?',
 assessment_indicator='Memahami informasi eksplisit dalam pesan singkat.'
where id='BNA-ENG-CAM-S2-LIS-03';
update public.questions set curriculum_unit_id='CAM-ESL-S2-READ',curriculum_unit_link_type='mapped',
 skill_id='ENG-CAM-S2-READ',prompt='Read the instruction: "First wash your hands, then eat your lunch." What should you do first?',
 assessment_indicator='Mengidentifikasi urutan tindakan dari instruksi tertulis.'
where id='BNA-ENG-CAM-S2-LIS-05';

-- Convert Cambridge Writing from answer-selection into typed written production.
update public.questions set q_type='SHORT_ANSWER',options_json='[]'::jsonb,
 prompt='Type the correct phrase for a cat.',answer='a cat',
 explain='The correct phrase is "a cat". Check the order and spelling of both words.',
 assessment_indicator='Menulis kata dan frasa sederhana dengan ejaan yang benar.'
where id='BNA-ENG-CAM-S2-WRITE-01';
update public.questions set q_type='SHORT_ANSWER',options_json='[]'::jsonb,
 prompt='Type the words in the correct order to make a sentence: is / This / bag / my.',
 answer='This is my bag.',
 explain='A sentence begins with a capital letter and ends with a full stop: "This is my bag."',
 assessment_indicator='Menyusun kata menjadi kalimat sederhana dengan urutan dan tanda baca yang benar.'
where id='BNA-ENG-CAM-S2-WRITE-02';
update public.questions set q_type='SHORT_ANSWER',options_json='[]'::jsonb,
 prompt='Type the missing word to complete the sentence: I ___ happy.',answer='am',
 explain='Use "am" after the subject "I": "I am happy."',
 assessment_indicator='Menulis kata yang tepat untuk melengkapi kalimat sederhana.'
where id='BNA-ENG-CAM-S2-WRITE-03';
update public.questions set q_type='SHORT_ANSWER',options_json='[]'::jsonb,
 prompt='Type the correct spelling of the day after Sunday.',answer='Monday',
 explain='The day after Sunday is Monday. Days of the week begin with a capital letter.',
 assessment_indicator='Menulis kosakata umum dengan ejaan dan huruf kapital yang tepat.'
where id='BNA-ENG-CAM-S2-WRITE-04';
update public.questions set q_type='SHORT_ANSWER',options_json='[]'::jsonb,
 prompt='Type the correct article to complete the sentence: I have ___ apple.',answer='an',
 explain='Use "an" before a word that begins with a vowel sound: "I have an apple."',
 assessment_indicator='Menulis kata fungsi yang tepat dalam kalimat sederhana.'
where id='BNA-ENG-CAM-S2-WRITE-05';

-- Correct the two flagged Mathematics answer keys and the fraction comparison.
update public.questions set options_json='["4","5","3","6"]'::jsonb,answer='4',
 explain='9 + 4 = 13, jadi bilangan yang harus ditambahkan adalah 4.'
where id='QA14-MTH-033';
update public.questions set options_json='["5","9","4","6"]'::jsonb,answer='5',
 explain='14 − 5 = 9, jadi bilangan yang tepat untuk mengisi kotak adalah 5.'
where id='QA14-MTH-043';
update public.questions set prompt='Dua kue berukuran sama besar. Kue pertama dibagi menjadi 2 bagian sama besar, sedangkan kue kedua dibagi menjadi 4 bagian sama besar. Potongan mana yang lebih besar: setengah atau seperempat?',
 explain='Jika ukuran kue utuh sama, satu dari dua bagian (setengah) lebih besar daripada satu dari empat bagian (seperempat).'
where id='QA14-MTH-067';

-- Clear repaired user flags.
delete from public.question_flags
where question_id in (
 'AI-1797205593395-18-pxzy','B2E-ENG-Y2-U02-079','B2E-ENG-Y2-U02-053',
 'AI-1797205593395-0-p25f','AI-1797205593395-2-8ofo','QA14-MTH-067',
 'B2M-MTH-Y2-L08-012','QA14-MTH-033','QA14-MTH-043'
);


-- Remove five exact duplicate phonics prompts found in the full-bank scan.
update public.questions set quality_status='duplicate_candidate',duplicate_of='B2E-ENG-PHO-U04-034'
where id='B2E-ENG-PHO-U06-034' and quality_status='reviewed_pass';
update public.questions set quality_status='duplicate_candidate',duplicate_of='B2E-ENG-PHO-U03-097'
where id='B2E-ENG-PHO-U05-095' and quality_status='reviewed_pass';
update public.questions set quality_status='duplicate_candidate',duplicate_of='B2E-ENG-PHO-U03-018'
where id='B2E-ENG-PHO-U06-018' and quality_status='reviewed_pass';
update public.questions set quality_status='duplicate_candidate',duplicate_of='B2E-ENG-PHO-U02-028'
where id='B2E-ENG-PHO-U06-028' and quality_status='reviewed_pass';
update public.questions set quality_status='duplicate_candidate',duplicate_of='B2E-ENG-PHO-U03-038'
where id='B2E-ENG-PHO-U06-038' and quality_status='reviewed_pass';

-- Correct four duplicated preposition prompts and replace them with new contexts.
update public.questions set assessment_indicator='Mengidentifikasi preposisi "in" untuk menunjukkan letak di dalam.' where id='B2E-ENG-Y2-U05-010';
update public.questions set assessment_indicator='Mengidentifikasi preposisi "on" untuk menunjukkan letak di atas.' where id='B2E-ENG-Y2-U05-020';
update public.questions set assessment_indicator='Mengidentifikasi preposisi "under" untuk menunjukkan letak di bawah.' where id='B2E-ENG-Y2-U05-030';
update public.questions set assessment_indicator='Mengidentifikasi frasa "next to" untuk menunjukkan letak di samping.' where id='B2E-ENG-Y2-U05-040';
update public.questions set quality_status='duplicate_candidate',duplicate_of='B2E-ENG-Y2-U05-010' where id='B2E-ENG-Y2-U05-070' and quality_status='reviewed_pass';
update public.questions set quality_status='duplicate_candidate',duplicate_of='B2E-ENG-Y2-U05-020' where id='B2E-ENG-Y2-U05-080' and quality_status='reviewed_pass';
update public.questions set quality_status='duplicate_candidate',duplicate_of='B2E-ENG-Y2-U05-030' where id='B2E-ENG-Y2-U05-090' and quality_status='reviewed_pass';
update public.questions set quality_status='duplicate_candidate',duplicate_of='B2E-ENG-Y2-U05-040' where id='B2E-ENG-Y2-U05-100' and quality_status='reviewed_pass';

insert into public.questions
(id,skill_id,subject,q_type,difficulty,prompt,options_json,answer,"explain",curriculum_unit_id,curriculum_unit_link_type,cognitive_level,assessment_indicator,misconception_tag,quality_status,generated_batch_id,source_section)
values
('BNA-ENG-U05-AUDIT-101','ENG-S1-U05-02','English','MCQ','Sedang','The cat is between two boxes. Which phrase tells where the cat is?','["between","under","on","next to"]'::jsonb,'between','The word "between" tells us the cat is in the space separating the two boxes.','ENG-Y2-U05','mapped','Apply','Menggunakan "between" untuk menunjukkan posisi di antara dua benda.','preposition_of_place','reviewed_pass','AUDIT-20261217-ENGU05-REPAIR','Prepositions of place'),
('BNA-ENG-U05-AUDIT-102','ENG-S1-U05-02','English','MCQ','Sedang','The ball is behind the box. Which word tells where the ball is?','["behind","in","on","under"]'::jsonb,'behind','The word "behind" tells us the ball is at the back of the box.','ENG-Y2-U05','mapped','Apply','Menggunakan "behind" untuk menunjukkan posisi di belakang.','preposition_of_place','reviewed_pass','AUDIT-20261217-ENGU05-REPAIR','Prepositions of place'),
('BNA-ENG-U05-AUDIT-103','ENG-S1-U05-02','English','MCQ','Sulit','A pencil is inside the pencil case, and the book is beside it. Which phrase tells where the book is?','["next to the pencil case","under the pencil case","in the pencil case","on the pencil case"]'::jsonb,'next to the pencil case','The book is beside the pencil case, so "next to the pencil case" describes its position.','ENG-Y2-U05','mapped','Analyze/Reason','Membaca petunjuk posisi dari hubungan dua benda.','preposition_of_place','reviewed_pass','AUDIT-20261217-ENGU05-REPAIR','Prepositions of place'),
('BNA-ENG-U05-AUDIT-104','ENG-S1-U05-02','English','MCQ','Sulit','The chair is in front of the table, not behind it or under it. Which phrase describes the chair''s position?','["in front of the table","behind the table","under the table","on the table"]'::jsonb,'in front of the table','The phrase "in front of the table" describes the chair''s position.','ENG-Y2-U05','mapped','Analyze/Reason','Membedakan frasa posisi dalam konteks.','preposition_of_place','reviewed_pass','AUDIT-20261217-ENGU05-REPAIR','Prepositions of place')
on conflict (id) do nothing;


commit;
