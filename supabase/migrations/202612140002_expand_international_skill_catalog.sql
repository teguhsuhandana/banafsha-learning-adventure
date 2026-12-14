-- BANAFSHA: katalog pengayaan internasional bertahap untuk kelas 2 akhir menuju kelas 3.
-- Tidak menghapus atau mengubah skill yang sudah ada.
insert into public.skills (skill_id, subject, domain, name, grade_level) values
  ('MTH-I01','Matematika','Pengayaan Internasional · Jembatan Kelas 3','Bilangan dan nilai tempat sampai 1.000', 2),
  ('MTH-I02','Matematika','Pengayaan Internasional · Jembatan Kelas 3','Strategi penjumlahan dan pengurangan sampai 1.000', 2),
  ('MTH-I03','Matematika','Pengayaan Internasional · Jembatan Kelas 3','Perkalian dan pembagian dengan kelompok dan array', 2),
  ('MTH-I04','Matematika','Pengayaan Internasional · Jembatan Kelas 3','Pengukuran, waktu, uang, dan pemecahan masalah', 2),
  ('MTH-I05','Matematika','Pengayaan Internasional · Jembatan Kelas 3','Geometri, pecahan, data, pola, dan logika', 2),
  ('ENG-I01','English','Pengayaan Internasional · Jembatan Kelas 3','Kosakata sehari-hari Pre-A1 menuju A1', 2),
  ('ENG-I02','English','Pengayaan Internasional · Jembatan Kelas 3','Komunikasi dan kalimat sederhana Pre-A1 menuju A1', 2),
  ('ENG-I03','English','Pengayaan Internasional · Jembatan Kelas 3','Phonics, membaca, dan menyimak dasar', 2)
on conflict (skill_id) do update set
  subject = excluded.subject,
  domain = excluded.domain,
  name = excluded.name,
  grade_level = excluded.grade_level;
