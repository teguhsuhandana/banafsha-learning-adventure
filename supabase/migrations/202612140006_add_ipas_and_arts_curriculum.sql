-- BANAFSHA: add Grade 2 foundations for IPAS and Seni & Budaya.
-- Additive and re-runnable. No existing skills or learning records are deleted.
insert into public.skills (skill_id, subject, domain, name, grade_level) values
  ('IPAS-01','IPAS','Pengamatan dan klasifikasi','Mengamati dan mengelompokkan makhluk hidup dan benda tak hidup',2),
  ('IPAS-02','IPAS','Makhluk hidup dan lingkungan','Kebutuhan makhluk hidup dan tempat hidupnya',2),
  ('IPAS-03','IPAS','Tubuh dan kesehatan','Tubuh, pancaindra, dan kebiasaan hidup sehat',2),
  ('IPAS-04','IPAS','Benda dan bahan','Bahan di sekitar dan sifat-sifatnya',2),
  ('IPAS-05','IPAS','Bumi dan alam','Cuaca, air, dan lingkungan alam',2),
  ('IPAS-06','IPAS','Lingkungan','Merawat lingkungan dan menggunakan sumber daya',2),
  ('SBD-01','Seni & Budaya','Seni rupa','Unsur seni rupa: garis, bentuk, warna, dan tekstur',2),
  ('SBD-02','Seni & Budaya','Seni rupa','Menggambar dan membuat karya sederhana',2),
  ('SBD-03','Seni & Budaya','Seni rupa dan kriya','Pola, tekstur, dan kolase',2),
  ('SBD-04','Seni & Budaya','Seni musik','Bunyi dan irama musik',2),
  ('SBD-05','Seni & Budaya','Seni gerak','Gerak dan ekspresi',2),
  ('SBD-06','Seni & Budaya','Apresiasi seni','Mengamati dan menghargai karya seni',2)
on conflict (skill_id) do update set
  subject = excluded.subject,
  domain = excluded.domain,
  name = excluded.name,
  grade_level = excluded.grade_level;
