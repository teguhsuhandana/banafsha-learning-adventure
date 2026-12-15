-- Exact Grade 2 skill map and prerequisite graph from the user's Product Master, with traceable unit codes.
insert into public.skills(skill_id,subject,domain,name,grade_level) values
('MTH-NUM-01','Matematika','Prasyarat Kelas 1 · penempatan','Membaca, menulis dan membandingkan bilangan sampai 20',1),
('MTH-NUM-02','Matematika','Yudhistira · Pelajaran 1A · Pilot','Membaca dan menulis bilangan 21–50',2),
('MTH-NUM-03','Matematika','Yudhistira · Pelajaran 1B · Pilot','Menyebut puluhan dan satuan bilangan sampai 50',2),
('MTH-NUM-04','Matematika','Yudhistira · Pelajaran 1C · Pilot','Membandingkan bilangan sampai 50 (lebih besar, lebih kecil, sama)',2),
('MTH-NUM-05','Matematika','Yudhistira · Pelajaran 1C · Pilot','Mengurutkan bilangan sampai 50',2),
('MTH-NUM-06','Matematika','Yudhistira · Pelajaran 2 dasar · Pilot','Menyusun dan menguraikan bilangan sampai 20',2),
('MTH-ADD-01','Matematika','Yudhistira · Pelajaran 2A · Pilot','Menjumlah sampai 10 dengan benda atau gambar',2),
('MTH-ADD-02','Matematika','Yudhistira · Pelajaran 2A · Pilot','Menjumlah sampai 20',2),
('MTH-SUB-01','Matematika','Yudhistira · Pelajaran 2B · Pilot','Mengurang sampai 10 dengan benda atau gambar',2),
('MTH-SUB-02','Matematika','Yudhistira · Pelajaran 2B · Pilot','Mengurang sampai 20',2),
('MTH-WPR-01','Matematika','Yudhistira · Pelajaran 2C · Pilot','Menyelesaikan cerita tambah/kurang sampai 20',2),
('MTH-ALG-01','Matematika','CP Fase A · pengembangan','Memahami makna tanda sama dengan (=)',2),
('MTH-NUM-07','Matematika','Yudhistira · Pelajaran 8A · lanjutan','Membaca dan menulis bilangan 51–100',2),
('MTH-NUM-08','Matematika','Yudhistira · Pelajaran 8B · lanjutan','Memahami nilai tempat sampai 100',2),
('MTH-NUM-09','Matematika','Yudhistira · Pelajaran 8C · lanjutan','Membandingkan bilangan sampai 100',2),
('MTH-NUM-10','Matematika','Yudhistira · Pelajaran 8C · lanjutan','Mengurutkan bilangan sampai 100',2),
('MTH-FRA-01','Matematika','Yudhistira · Pelajaran 3A · lanjutan','Mengenal setengah dari benda dan kumpulan',2),
('MTH-FRA-02','Matematika','Yudhistira · Pelajaran 3B · lanjutan','Mengenal seperempat',2),
('MTH-PAT-01','Matematika','Yudhistira · Pelajaran 4A · lanjutan','Mengenal pola bentuk, warna, gerak dan bunyi',2),
('MTH-PAT-02','Matematika','Yudhistira · Pelajaran 4B · lanjutan','Melengkapi dan melanjutkan pola',2),
('MTH-GEO-01','Matematika','Yudhistira · Pelajaran 5A · lanjutan','Mengenal bangun datar',2),
('MTH-GEO-02','Matematika','Yudhistira · Pelajaran 5B · lanjutan','Mengenal bangun ruang',2),
('MTH-GEO-03','Matematika','Yudhistira · Pelajaran 6A · lanjutan','Menyebut posisi benda: kanan, kiri, depan, belakang, atas dan bawah',2),
('MTH-GEO-04','Matematika','Yudhistira · Pelajaran 6B · lanjutan','Menggambar atau menempatkan benda sesuai posisi',2),
('MTH-MEA-01','Matematika','Yudhistira · Pelajaran 7A · lanjutan','Membandingkan berat benda',2),
('MTH-MEA-02','Matematika','Yudhistira · Pelajaran 7B · lanjutan','Membandingkan lama waktu',2),
('MTH-MEA-03','Matematika','Yudhistira · Pelajaran 7C · lanjutan','Mengenal pagi, siang, sore dan malam',2),
('MTH-MEA-04','Matematika','CP Fase A · pengembangan (cek buku)','Membandingkan atau menaksir panjang dengan satuan tidak baku',2),
('MTH-DAT-01','Matematika','Yudhistira · Pelajaran 9A · lanjutan','Mengelompokkan dan menyortir data',2),
('MTH-DAT-02','Matematika','Yudhistira · Pelajaran 9B · lanjutan','Membaca dan membuat diagram turus',2),
('MTH-DAT-03','Matematika','Yudhistira · Pelajaran 9C · lanjutan','Membaca diagram gambar atau piktogram',2),
('MTH-ADD-03','Matematika','Rekomendasi pedagogis · pengembangan','Memahami hubungan tambah-kurang melalui fact families',2),
('ENG-S1-U01-01','English','Yudhistira · Semester 1 · Lesson 1','Kosakata buah dan ungkapan suka/tidak suka',2),
('ENG-S1-U01-02','English','Yudhistira · Semester 1 · Lesson 1','Bertanya dan menjawab Do you like ...? dengan respons Yes/No.',2),
('ENG-S1-U02-01','English','Yudhistira · Semester 1 · Lesson 2','Kosakata buah favorit keluarga',2),
('ENG-S1-U02-02','English','Yudhistira · Semester 1 · Lesson 2','Menyatakan kesukaan orang lain dengan he/she likes dan doesn''t like.',2),
('ENG-S1-U03-01','English','Yudhistira · Semester 1 · Lesson 3','Kosakata benda di kelas',2),
('ENG-S1-U03-02','English','Yudhistira · Semester 1 · Lesson 3','Menggunakan there is/there are untuk benda tunggal dan jamak.',2),
('ENG-S1-U04-01','English','Yudhistira · Semester 1 · Lesson 4','Angka 11–20 dan benda kelas',2),
('ENG-S1-U04-02','English','Yudhistira · Semester 1 · Lesson 4','Menghitung dan bertanya How many ...?.',2),
('ENG-S1-U05-01','English','Yudhistira · Semester 1 · Lesson 5','Kosakata benda kelas dan posisi',2),
('ENG-S1-U05-02','English','Yudhistira · Semester 1 · Lesson 5','Menggunakan preposisi untuk menyatakan letak benda.',2),
('ENG-S2-U06-01','English','Yudhistira · Semester 2 · Lesson 6','Kosakata anggota keluarga',2),
('ENG-S2-U06-02','English','Yudhistira · Semester 2 · Lesson 6','Memperkenalkan anggota keluarga dan memakai my/your/his/her.',2),
('ENG-S2-U07-01','English','Yudhistira · Semester 2 · Lesson 7','Kosakata anggota keluarga dan sifat',2),
('ENG-S2-U07-02','English','Yudhistira · Semester 2 · Lesson 7','Menggambarkan orang dengan adjective dan be.',2),
('ENG-S2-U08-01','English','Yudhistira · Semester 2 · Lesson 8','Kosakata hewan dan sifat',2),
('ENG-S2-U08-02','English','Yudhistira · Semester 2 · Lesson 8','Menyebut hewan dan mendeskripsikan cirinya.',2),
('ENG-S2-U09-01','English','Yudhistira · Semester 2 · Lesson 9','Bagian tubuh hewan',2),
('ENG-S2-U09-02','English','Yudhistira · Semester 2 · Lesson 9','Menggunakan has/have dalam deskripsi sederhana.',2),
('ENG-S2-U10-01','English','Yudhistira · Semester 2 · Lesson 10','Kosakata makanan dan minuman',2),
('ENG-S2-U10-02','English','Yudhistira · Semester 2 · Lesson 10','Menyatakan suka/tidak suka makanan dengan pertanyaan Yes/No.',2),
('ENG-PHO-01','English','Foundation · Phonics','Mengenal huruf A–Z (nama dan bentuk)',2),
('ENG-PHO-02','English','Foundation · Phonics','Mengenal bunyi huruf set 1: s, a, t, p, i, n',2),
('ENG-PHO-03','English','Foundation · Phonics','Mengenal bunyi huruf set 2: m, d, g, o, c, k',2),
('ENG-PHO-04','English','Foundation · Phonics','Menggabungkan bunyi menjadi kata sederhana (blending)',2),
('ENG-PHO-05','English','Foundation · Phonics','Membaca kata CVC sederhana (cat, dog, pig)',2),
('ENG-PHO-06','English','Foundation · Phonics','Mendengar dan memilah bunyi awal kata',2)
on conflict(skill_id) do update set subject=excluded.subject,domain=excluded.domain,name=excluded.name,grade_level=excluded.grade_level;

create table if not exists public.curriculum_skill_prerequisites (
 skill_id text not null references public.skills(skill_id) on delete cascade,
 prerequisite_skill_id text not null references public.skills(skill_id) on delete restrict,
 source_basis text not null,
 created_at timestamptz not null default now(),
 primary key(skill_id,prerequisite_skill_id),
 check(skill_id <> prerequisite_skill_id)
);
alter table public.curriculum_skill_prerequisites enable row level security;
drop policy if exists "authenticated read curriculum skill prerequisites" on public.curriculum_skill_prerequisites;
create policy "authenticated read curriculum skill prerequisites" on public.curriculum_skill_prerequisites for select to authenticated using(true);
grant select on public.curriculum_skill_prerequisites to authenticated;

insert into public.curriculum_skill_prerequisites(skill_id,prerequisite_skill_id,source_basis) values
('MTH-NUM-02','MTH-NUM-01','Product Master NANAF p.41–42; prasyarat resmi peta skill kelas 2 atau gerbang pengayaan internasional BANAFSHA.'),
('MTH-NUM-03','MTH-NUM-02','Product Master NANAF p.41–42; prasyarat resmi peta skill kelas 2 atau gerbang pengayaan internasional BANAFSHA.'),
('MTH-NUM-04','MTH-NUM-03','Product Master NANAF p.41–42; prasyarat resmi peta skill kelas 2 atau gerbang pengayaan internasional BANAFSHA.'),
('MTH-NUM-05','MTH-NUM-04','Product Master NANAF p.41–42; prasyarat resmi peta skill kelas 2 atau gerbang pengayaan internasional BANAFSHA.'),
('MTH-NUM-06','MTH-NUM-01','Product Master NANAF p.41–42; prasyarat resmi peta skill kelas 2 atau gerbang pengayaan internasional BANAFSHA.'),
('MTH-ADD-01','MTH-NUM-06','Product Master NANAF p.41–42; prasyarat resmi peta skill kelas 2 atau gerbang pengayaan internasional BANAFSHA.'),
('MTH-ADD-02','MTH-ADD-01','Product Master NANAF p.41–42; prasyarat resmi peta skill kelas 2 atau gerbang pengayaan internasional BANAFSHA.'),
('MTH-SUB-01','MTH-NUM-06','Product Master NANAF p.41–42; prasyarat resmi peta skill kelas 2 atau gerbang pengayaan internasional BANAFSHA.'),
('MTH-SUB-02','MTH-SUB-01','Product Master NANAF p.41–42; prasyarat resmi peta skill kelas 2 atau gerbang pengayaan internasional BANAFSHA.'),
('MTH-WPR-01','MTH-ADD-02','Product Master NANAF p.41–42; prasyarat resmi peta skill kelas 2 atau gerbang pengayaan internasional BANAFSHA.'),
('MTH-WPR-01','MTH-SUB-02','Product Master NANAF p.41–42; prasyarat resmi peta skill kelas 2 atau gerbang pengayaan internasional BANAFSHA.'),
('MTH-ALG-01','MTH-ADD-01','Product Master NANAF p.41–42; prasyarat resmi peta skill kelas 2 atau gerbang pengayaan internasional BANAFSHA.'),
('MTH-ALG-01','MTH-SUB-01','Product Master NANAF p.41–42; prasyarat resmi peta skill kelas 2 atau gerbang pengayaan internasional BANAFSHA.'),
('MTH-NUM-07','MTH-NUM-02','Product Master NANAF p.41–42; prasyarat resmi peta skill kelas 2 atau gerbang pengayaan internasional BANAFSHA.'),
('MTH-NUM-08','MTH-NUM-03','Product Master NANAF p.41–42; prasyarat resmi peta skill kelas 2 atau gerbang pengayaan internasional BANAFSHA.'),
('MTH-NUM-08','MTH-NUM-07','Product Master NANAF p.41–42; prasyarat resmi peta skill kelas 2 atau gerbang pengayaan internasional BANAFSHA.'),
('MTH-NUM-09','MTH-NUM-04','Product Master NANAF p.41–42; prasyarat resmi peta skill kelas 2 atau gerbang pengayaan internasional BANAFSHA.'),
('MTH-NUM-09','MTH-NUM-08','Product Master NANAF p.41–42; prasyarat resmi peta skill kelas 2 atau gerbang pengayaan internasional BANAFSHA.'),
('MTH-NUM-10','MTH-NUM-05','Product Master NANAF p.41–42; prasyarat resmi peta skill kelas 2 atau gerbang pengayaan internasional BANAFSHA.'),
('MTH-NUM-10','MTH-NUM-09','Product Master NANAF p.41–42; prasyarat resmi peta skill kelas 2 atau gerbang pengayaan internasional BANAFSHA.'),
('MTH-FRA-02','MTH-FRA-01','Product Master NANAF p.41–42; prasyarat resmi peta skill kelas 2 atau gerbang pengayaan internasional BANAFSHA.'),
('MTH-PAT-02','MTH-PAT-01','Product Master NANAF p.41–42; prasyarat resmi peta skill kelas 2 atau gerbang pengayaan internasional BANAFSHA.'),
('MTH-GEO-02','MTH-GEO-01','Product Master NANAF p.41–42; prasyarat resmi peta skill kelas 2 atau gerbang pengayaan internasional BANAFSHA.'),
('MTH-GEO-04','MTH-GEO-03','Product Master NANAF p.41–42; prasyarat resmi peta skill kelas 2 atau gerbang pengayaan internasional BANAFSHA.'),
('MTH-MEA-03','MTH-MEA-02','Product Master NANAF p.41–42; prasyarat resmi peta skill kelas 2 atau gerbang pengayaan internasional BANAFSHA.'),
('MTH-DAT-02','MTH-DAT-01','Product Master NANAF p.41–42; prasyarat resmi peta skill kelas 2 atau gerbang pengayaan internasional BANAFSHA.'),
('MTH-DAT-03','MTH-DAT-01','Product Master NANAF p.41–42; prasyarat resmi peta skill kelas 2 atau gerbang pengayaan internasional BANAFSHA.'),
('MTH-ADD-03','MTH-ADD-02','Product Master NANAF p.41–42; prasyarat resmi peta skill kelas 2 atau gerbang pengayaan internasional BANAFSHA.'),
('MTH-ADD-03','MTH-SUB-02','Product Master NANAF p.41–42; prasyarat resmi peta skill kelas 2 atau gerbang pengayaan internasional BANAFSHA.'),
('MTH-SG-P2-02','MTH-NUM-07','Product Master NANAF p.41–42; prasyarat resmi peta skill kelas 2 atau gerbang pengayaan internasional BANAFSHA.'),
('MTH-SG-P2-02','MTH-NUM-08','Product Master NANAF p.41–42; prasyarat resmi peta skill kelas 2 atau gerbang pengayaan internasional BANAFSHA.'),
('MTH-SG-P2-02','MTH-ADD-02','Product Master NANAF p.41–42; prasyarat resmi peta skill kelas 2 atau gerbang pengayaan internasional BANAFSHA.'),
('MTH-SG-P2-02','MTH-SUB-02','Product Master NANAF p.41–42; prasyarat resmi peta skill kelas 2 atau gerbang pengayaan internasional BANAFSHA.'),
('MTH-SG-P2-03','MTH-ADD-02','Product Master NANAF p.41–42; prasyarat resmi peta skill kelas 2 atau gerbang pengayaan internasional BANAFSHA.'),
('MTH-SG-P2-04','MTH-FRA-01','Product Master NANAF p.41–42; prasyarat resmi peta skill kelas 2 atau gerbang pengayaan internasional BANAFSHA.'),
('MTH-SG-P2-04','MTH-FRA-02','Product Master NANAF p.41–42; prasyarat resmi peta skill kelas 2 atau gerbang pengayaan internasional BANAFSHA.'),
('MTH-SG-P2-05','MTH-MEA-01','Product Master NANAF p.41–42; prasyarat resmi peta skill kelas 2 atau gerbang pengayaan internasional BANAFSHA.'),
('MTH-SG-P2-05','MTH-MEA-02','Product Master NANAF p.41–42; prasyarat resmi peta skill kelas 2 atau gerbang pengayaan internasional BANAFSHA.'),
('MTH-SG-P2-05','MTH-DAT-01','Product Master NANAF p.41–42; prasyarat resmi peta skill kelas 2 atau gerbang pengayaan internasional BANAFSHA.')
on conflict(skill_id,prerequisite_skill_id) do update set source_basis=excluded.source_basis;

alter table public.curriculum_unit_content add column if not exists prerequisite_skill_ids jsonb not null default '[]'::jsonb;

-- Exact 9-lesson Mathematics skill mapping (31 Grade 2 skills + one Grade 1 placement prerequisite).
update public.curriculum_unit_content set primary_skill_id='MTH-NUM-02',
 skill_ids='["MTH-NUM-02","MTH-NUM-03","MTH-NUM-04","MTH-NUM-05"]'::jsonb,
 source_basis='Product Master NANAF, halaman 40–42: 9 Pelajaran Matematika 2 Yudhistira. 31 skill kelas 2 dipetakan sesuai kode, urutan pelajaran, prasyarat dan status pilot/lanjutan. Materi tambahan ditulis orisinal BANAFSHA.'
where id='MTH-Y2-L01';
update public.curriculum_unit_content set primary_skill_id='MTH-ADD-01',
 skill_ids='["MTH-NUM-06","MTH-ADD-01","MTH-ADD-02","MTH-SUB-01","MTH-SUB-02","MTH-WPR-01","MTH-ALG-01","MTH-ADD-03"]'::jsonb,
 source_basis='Product Master NANAF, halaman 41–42: Pelajaran 2A–2C. Target inti tambah/kurang sampai 20; makna tanda sama dengan dan hubungan tambah-kurang dicatat sebagai penguatan CP/rekomendasi, bukan mengganti cakupan buku.'
where id='MTH-Y2-L02';
update public.curriculum_unit_content set primary_skill_id='MTH-FRA-01',skill_ids='["MTH-FRA-01","MTH-FRA-02"]'::jsonb,source_basis='Product Master NANAF, halaman 42: Pelajaran 3A–3B.' where id='MTH-Y2-L03';
update public.curriculum_unit_content set primary_skill_id='MTH-PAT-01',skill_ids='["MTH-PAT-01","MTH-PAT-02"]'::jsonb,source_basis='Product Master NANAF, halaman 42: Pelajaran 4A–4B.' where id='MTH-Y2-L04';
update public.curriculum_unit_content set primary_skill_id='MTH-GEO-01',skill_ids='["MTH-GEO-01","MTH-GEO-02"]'::jsonb,source_basis='Product Master NANAF, halaman 42: Pelajaran 5A–5B.' where id='MTH-Y2-L05';
update public.curriculum_unit_content set primary_skill_id='MTH-GEO-03',skill_ids='["MTH-GEO-03","MTH-GEO-04"]'::jsonb,source_basis='Product Master NANAF, halaman 42: Pelajaran 6A–6B. Catatan salah cetak daftar asesmen Pelajaran 4 yang berulang di bagian Pelajaran 6 tetap ditandai untuk verifikasi fisik.'
where id='MTH-Y2-L06';
update public.curriculum_unit_content set primary_skill_id='MTH-MEA-01',skill_ids='["MTH-MEA-01","MTH-MEA-02","MTH-MEA-03","MTH-MEA-04"]'::jsonb,
 source_basis='Product Master NANAF, halaman 42: Pelajaran 7A–7C. MTH-MEA-04 (panjang dengan satuan tidak baku) berasal dari CP dan ditandai cek buku karena tidak terlihat sebagai subbab tersendiri pada daftar isi.'
where id='MTH-Y2-L07';
update public.curriculum_unit_content set primary_skill_id='MTH-NUM-07',skill_ids='["MTH-NUM-07","MTH-NUM-08","MTH-NUM-09","MTH-NUM-10"]'::jsonb,source_basis='Product Master NANAF, halaman 41–42: Pelajaran 8A–8C.' where id='MTH-Y2-L08';
update public.curriculum_unit_content set primary_skill_id='MTH-DAT-01',skill_ids='["MTH-DAT-01","MTH-DAT-02","MTH-DAT-03"]'::jsonb,source_basis='Product Master NANAF, halaman 42: Pelajaran 9A–9C. Piktogram dibatasi maksimal 4 kategori sesuai CP.' where id='MTH-Y2-L09';

update public.curriculum_unit_content set unit_code='ENG-S1-U01',primary_skill_id='ENG-S1-U01-01',skill_ids='["ENG-S1-U01-01","ENG-S1-U01-02"]'::jsonb,source_basis='Product Master NANAF (USULAN), halaman 46–48: pemetaan 10 Lesson Basic English 2 Yudhistira. Struktur Warm-up, Read, Speak, HOTS, Evaluation, Reflection, Deep Learning Project dan Pancasila Reinforcement; contoh/latihan BANAFSHA ditulis orisinal.' where id='ENG-Y2-U01';
update public.curriculum_unit_content set unit_code='ENG-S1-U02',primary_skill_id='ENG-S1-U02-01',skill_ids='["ENG-S1-U02-01","ENG-S1-U02-02"]'::jsonb,source_basis='Product Master NANAF (USULAN), halaman 46–48: pemetaan 10 Lesson Basic English 2 Yudhistira. Struktur Warm-up, Read, Speak, HOTS, Evaluation, Reflection, Deep Learning Project dan Pancasila Reinforcement; contoh/latihan BANAFSHA ditulis orisinal.' where id='ENG-Y2-U02';
update public.curriculum_unit_content set unit_code='ENG-S1-U03',primary_skill_id='ENG-S1-U03-01',skill_ids='["ENG-S1-U03-01","ENG-S1-U03-02"]'::jsonb,source_basis='Product Master NANAF (USULAN), halaman 46–48: pemetaan 10 Lesson Basic English 2 Yudhistira. Struktur Warm-up, Read, Speak, HOTS, Evaluation, Reflection, Deep Learning Project dan Pancasila Reinforcement; contoh/latihan BANAFSHA ditulis orisinal.' where id='ENG-Y2-U03';
update public.curriculum_unit_content set unit_code='ENG-S1-U04',primary_skill_id='ENG-S1-U04-01',skill_ids='["ENG-S1-U04-01","ENG-S1-U04-02"]'::jsonb,source_basis='Product Master NANAF (USULAN), halaman 46–48: pemetaan 10 Lesson Basic English 2 Yudhistira. Struktur Warm-up, Read, Speak, HOTS, Evaluation, Reflection, Deep Learning Project dan Pancasila Reinforcement; contoh/latihan BANAFSHA ditulis orisinal.' where id='ENG-Y2-U04';
update public.curriculum_unit_content set unit_code='ENG-S1-U05',primary_skill_id='ENG-S1-U05-01',skill_ids='["ENG-S1-U05-01","ENG-S1-U05-02"]'::jsonb,source_basis='Product Master NANAF (USULAN), halaman 46–48: pemetaan 10 Lesson Basic English 2 Yudhistira. Struktur Warm-up, Read, Speak, HOTS, Evaluation, Reflection, Deep Learning Project dan Pancasila Reinforcement; contoh/latihan BANAFSHA ditulis orisinal.' where id='ENG-Y2-U05';
update public.curriculum_unit_content set unit_code='ENG-S2-U06',primary_skill_id='ENG-S2-U06-01',skill_ids='["ENG-S2-U06-01","ENG-S2-U06-02"]'::jsonb,source_basis='Product Master NANAF (USULAN), halaman 46–48: pemetaan 10 Lesson Basic English 2 Yudhistira. Struktur Warm-up, Read, Speak, HOTS, Evaluation, Reflection, Deep Learning Project dan Pancasila Reinforcement; contoh/latihan BANAFSHA ditulis orisinal.' where id='ENG-Y2-U06';
update public.curriculum_unit_content set unit_code='ENG-S2-U07',primary_skill_id='ENG-S2-U07-01',skill_ids='["ENG-S2-U07-01","ENG-S2-U07-02"]'::jsonb,source_basis='Product Master NANAF (USULAN), halaman 46–48: pemetaan 10 Lesson Basic English 2 Yudhistira. Struktur Warm-up, Read, Speak, HOTS, Evaluation, Reflection, Deep Learning Project dan Pancasila Reinforcement; contoh/latihan BANAFSHA ditulis orisinal.' where id='ENG-Y2-U07';
update public.curriculum_unit_content set unit_code='ENG-S2-U08',primary_skill_id='ENG-S2-U08-01',skill_ids='["ENG-S2-U08-01","ENG-S2-U08-02"]'::jsonb,source_basis='Product Master NANAF (USULAN), halaman 46–48: pemetaan 10 Lesson Basic English 2 Yudhistira. Struktur Warm-up, Read, Speak, HOTS, Evaluation, Reflection, Deep Learning Project dan Pancasila Reinforcement; contoh/latihan BANAFSHA ditulis orisinal.' where id='ENG-Y2-U08';
update public.curriculum_unit_content set unit_code='ENG-S2-U09',primary_skill_id='ENG-S2-U09-01',skill_ids='["ENG-S2-U09-01","ENG-S2-U09-02"]'::jsonb,source_basis='Product Master NANAF (USULAN), halaman 46–48: pemetaan 10 Lesson Basic English 2 Yudhistira. Struktur Warm-up, Read, Speak, HOTS, Evaluation, Reflection, Deep Learning Project dan Pancasila Reinforcement; contoh/latihan BANAFSHA ditulis orisinal.' where id='ENG-Y2-U09';
update public.curriculum_unit_content set unit_code='ENG-S2-U10',primary_skill_id='ENG-S2-U10-01',skill_ids='["ENG-S2-U10-01","ENG-S2-U10-02"]'::jsonb,source_basis='Product Master NANAF (USULAN), halaman 46–48: pemetaan 10 Lesson Basic English 2 Yudhistira. Struktur Warm-up, Read, Speak, HOTS, Evaluation, Reflection, Deep Learning Project dan Pancasila Reinforcement; contoh/latihan BANAFSHA ditulis orisinal.' where id='ENG-Y2-U10';

-- Deep Learning cycle from the Yudhistira book: understand -> apply -> reflect.
update public.curriculum_unit_content
set teaching_sequence =
 jsonb_set(jsonb_set(jsonb_set(teaching_sequence,'{0,phase}','"Memahami"'::jsonb),'{1,phase}','"Mengaplikasikan"'::jsonb),'{2,phase}','"Merefleksi"'::jsonb),
 source_basis=source_basis || ' Siklus mengajar diselaraskan dengan Pembelajaran Mendalam: memahami, mengaplikasikan, merefleksi.'
where framework_id='BANAFSHA-YUDHISTIRA-MATH2-2026';

-- English: retain the book's seven recurring lesson elements, with original activity content and no score for writing/speaking.
update public.curriculum_unit_content
set teaching_sequence='[
 {"phase":"Warm-up & Words","teacher_action":"Aktifkan topik melalui gambar/benda nyata, suara dan permainan pencocokan kosakata.","child_action":"Menunjuk, mendengar, memilih dan mengucapkan kata tanpa tekanan."},
 {"phase":"Read","teacher_action":"Bacakan teks/kalimat pendek orisinal dengan dukungan ilustrasi dan instruksi dwibahasa.","child_action":"Menyimak, mencocokkan gambar, mengenali kata/frasa dan menjawab secara lisan."},
 {"phase":"Speak","teacher_action":"Modelkan dialog dan beri giliran tanya-jawab atau role-play singkat.","child_action":"Menggunakan pola target; aktivitas bicara dicatat selesai, bukan diberi nilai."},
 {"phase":"Language Focus","teacher_action":"Latih satu pola kalimat bermakna melalui contoh dan kontras; hindari istilah grammar yang tidak diperlukan.","child_action":"Memilih, menyusun dan melengkapi pola kalimat dalam konteks."},
 {"phase":"HOTS","teacher_action":"Ajukan tantangan sederhana untuk membandingkan, mengelompokkan, memilih dan menjelaskan alasan.","child_action":"Memberi alasan singkat atau membuat pilihan berdasarkan informasi."},
 {"phase":"Evaluation & Reflection","teacher_action":"Lakukan cek ringan listening/word recognition dan tutup dengan daftar I can...","child_action":"Menunjukkan apa yang sudah bisa dan menyampaikan perasaan belajar."},
 {"phase":"Deep Learning Project & Pancasila Reinforcement","teacher_action":"Hubungkan bahasa dengan proyek kecil di rumah, kerja sama, rasa hormat dan tanggung jawab.","child_action":"Membuat karya/aksi kecil dan menceritakan hasilnya."}
]'::jsonb,
 practice_types='["Warm-up & Words: picture/real-object matching","Read: listen to a short original illustrated text","Speak: short dialogue and role-play; completion only, not scored","Language Focus: sentence patterns in context","HOTS: compare, classify, choose and explain","Writing: word tracing or arranging words/sentences; no score","Evaluation: gentle listening and word-recognition check","Reflection: I can...","Deep Learning Project","Pancasila Reinforcement"]'::jsonb,
 mastery_evidence='["Listening comprehension target ≥80% as an adjustable starting threshold, calibrated to the child.","Reading/word recognition target ≥80% as an adjustable starting threshold.","Speaking activity is recorded as completed; speaking quality is not given a numeric score at this age.","Writing/tracing and word arrangement are practice evidence only, not mandatory scored mastery.","Use evidence from more than one session; no timer, penalty or forced repetition."]'::jsonb,
 source_basis=source_basis || ' Buku memuat Warm-up, Read, Speak, HOTS, Evaluation, Reflection (I can...), Deep Learning Project dan Pancasila Reinforcement; tulisan hanya tracing/menyusun kata tanpa skor wajib.'
where framework_id='BANAFSHA-YUDHISTIRA-ENG2-2026';

-- Recalculate unit-level prerequisites (exclude prerequisites that are taught inside the same unit).
update public.curriculum_unit_content u
set prerequisite_skill_ids = coalesce((
 select jsonb_agg(distinct p.prerequisite_skill_id order by p.prerequisite_skill_id)
 from public.curriculum_skill_prerequisites p
 where p.skill_id in (select jsonb_array_elements_text(u.skill_ids))
   and not (u.skill_ids @> jsonb_build_array(p.prerequisite_skill_id))
),'[]'::jsonb);

-- Remove the temporary generic skill aliases now replaced by the exact Product Master IDs.
delete from public.skills s
where (s.skill_id like 'MTH-Y2-L%' or s.skill_id like 'ENG-Y2-U%' or s.skill_id like 'ENG-PHO-Y2-%')
and not exists (select 1 from public.questions q where q.skill_id=s.skill_id)
and not exists (select 1 from public.curriculum_unit_content u where u.primary_skill_id=s.skill_id);

update public.curriculum_reference_books set
 title='Matematika 2 SD – Kurikulum Merdeka, Pembelajaran Mendalam (Yudhistira)',
 notes='Judul dan pendekatan diverifikasi dari foto buku pengguna/Product Master. Katalog resmi Yudhistira juga mencantumkan Matematika Kelas 2 SD/MI. ISBN/edisi fisik belum terlihat; daftar 9 Pelajaran dipetakan dari Product Master.'
where id='YUDH-MAT-KLS2';
update public.curriculum_reference_books set
 title='Basic English 2 SD – Kurikulum Merdeka, Pembelajaran Mendalam (Yudhistira)',
 notes='Foto buku pengguna/Product Master mengonfirmasi 10 Lesson, instruksi dwibahasa, Language Focus, Reading, Writing, Grammar dan Vocabulary. Katalog resmi Yudhistira mencantumkan Basic English Kelas 2 SD/MI. ISBN/edisi fisik belum terlihat.'
where id='YUDH-ENG-KLS2';
