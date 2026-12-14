insert into public.questions
  (id, skill_id, subject, q_type, difficulty, prompt, options_json, answer, explain)
values
  ('SA-MTH-04-001','MTH-04','Matematika','SHORT_ANSWER','Mudah','Berapakah hasil dari 8 + 5?','[]'::jsonb,'13','Mulai dari 8, lalu lanjutkan lima langkah: 9, 10, 11, 12, 13.'),
  ('SA-MTH-04-002','MTH-04','Matematika','SHORT_ANSWER','Mudah','Rani memiliki 9 pensil. Ia mendapat 4 pensil lagi. Berapa pensil Rani sekarang?','[]'::jsonb,'13','Jumlahkan 9 pensil dan 4 pensil yang baru diterima. Hasilnya 13 pensil.'),
  ('SA-IND-1-001','IND-1','Bahasa Indonesia','SHORT_ANSWER','Mudah','Perasaan saat mendapat hadiah yang disukai biasanya disebut apa?','[]'::jsonb,'senang','Kata senang menyatakan perasaan gembira ketika mengalami hal yang menyenangkan.'),
  ('SA-IND-1-002','IND-1','Bahasa Indonesia','SHORT_ANSWER','Mudah','Jika teman sedang sedih, tindakan baik yang dapat kita lakukan adalah ... (satu kata).','[]'::jsonb,'menghibur','Menghibur teman dapat dilakukan dengan mendengarkan, menemani, dan memberi kata-kata yang baik.'),
  ('SA-ENG-U1-01-001','ENG-U1-01','English','SHORT_ANSWER','Mudah','Write the English word for ibu.','[]'::jsonb,'mother','Mother means ibu. Say the word slowly: moth-er.'),
  ('SA-ENG-U1-01-002','ENG-U1-01','English','SHORT_ANSWER','Mudah','Write the English word for ayah.','[]'::jsonb,'father','Father means ayah. Say the word slowly: fath-er.'),
  ('SA-IPAS-01-001','IPAS-01','IPAS','SHORT_ANSWER','Mudah','Kucing, pohon, dan manusia termasuk kelompok apa?','[]'::jsonb,'makhluk hidup','Makhluk hidup membutuhkan kebutuhan dasar dan dapat tumbuh.'),
  ('SA-IPAS-01-002','IPAS-01','IPAS','SHORT_ANSWER','Mudah','Batu, meja, dan air termasuk kelompok apa?','[]'::jsonb,'benda tak hidup','Benda tak hidup tidak tumbuh dan tidak membutuhkan makanan seperti makhluk hidup.'),
  ('SA-PPK-1-001','PPK-1','Pendidikan Pancasila','SHORT_ANSWER','Mudah','Aturan dibuat agar kehidupan bersama menjadi lebih ... (satu kata).','[]'::jsonb,'tertib','Mematuhi aturan membantu kegiatan bersama berjalan aman dan tertib.'),
  ('SA-PPK-1-002','PPK-1','Pendidikan Pancasila','SHORT_ANSWER','Mudah','Saat ingin meminjam barang teman, kita harus meminta ... terlebih dahulu.','[]'::jsonb,'izin','Meminta izin menunjukkan sikap menghargai hak dan barang milik orang lain.'),
  ('SA-SBD-01-001','SBD-01','Seni & Budaya','SHORT_ANSWER','Mudah','Unsur seni rupa yang membuat gambar tampak merah, biru, atau kuning disebut apa?','[]'::jsonb,'warna','Warna membantu membuat karya terlihat menarik dan menyampaikan suasana.'),
  ('SA-SBD-01-002','SBD-01','Seni & Budaya','SHORT_ANSWER','Mudah','Unsur seni rupa berupa goresan memanjang disebut apa?','[]'::jsonb,'garis','Garis dapat dibuat lurus, lengkung, zigzag, tebal, atau tipis.')
on conflict (id) do nothing;\n