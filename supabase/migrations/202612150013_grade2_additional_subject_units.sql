-- Grade 2 chapter maps for the additional school subjects.
-- Yudhistira edition/page references remain explicitly unverified until physical books are checked.
with src(id,subject,skill_id,unit_order,unit_title,outcome_id,learning_track) as (
 values
 ('BI-Y2-B01','Bahasa Indonesia','IND-1',1,'Bab 1 · Mengenal Perasaan','CP25-BI-A','school_core'),
 ('BI-Y2-B02','Bahasa Indonesia','IND-2',2,'Bab 2 · Menjaga Kesehatan','CP25-BI-A','school_core'),
 ('BI-Y2-B03','Bahasa Indonesia','IND-3',3,'Bab 3 · Berhati-hati di Mana Saja','CP25-BI-A','school_core'),
 ('BI-Y2-B04','Bahasa Indonesia','IND-4',4,'Bab 4 · Keluargaku Unik','CP25-BI-A','school_core'),
 ('BI-Y2-B05','Bahasa Indonesia','IND-5',5,'Bab 5 · Berteman dalam Keragaman','CP25-BI-A','school_core'),
 ('BI-Y2-B06','Bahasa Indonesia','IND-6',6,'Bab 6 · Bijak Memakai Uang','CP25-BI-A','school_core'),
 ('BI-Y2-B07','Bahasa Indonesia','IND-7',7,'Bab 7 · Sayang Lingkungan','CP25-BI-A','school_core'),
 ('BI-Y2-B08','Bahasa Indonesia','IND-8',8,'Bab 8 · Hobi yang Jadi Prestasi','CP25-BI-A','school_core'),
 ('IPAS-Y2-U01','IPAS','IPAS-01',1,'Unit 1 · Pengamatan dan Klasifikasi','IPAS-PRE-A2','enrichment'),
 ('IPAS-Y2-U02','IPAS','IPAS-02',2,'Unit 2 · Makhluk Hidup dan Lingkungan','IPAS-PRE-A2','enrichment'),
 ('IPAS-Y2-U03','IPAS','IPAS-03',3,'Unit 3 · Tubuh dan Kesehatan','IPAS-PRE-A2','enrichment'),
 ('IPAS-Y2-U04','IPAS','IPAS-04',4,'Unit 4 · Benda dan Bahan','IPAS-PRE-A2','enrichment'),
 ('IPAS-Y2-U05','IPAS','IPAS-05',5,'Unit 5 · Bumi dan Alam','IPAS-PRE-A2','enrichment'),
 ('IPAS-Y2-U06','IPAS','IPAS-06',6,'Unit 6 · Merawat Lingkungan','IPAS-PRE-A2','enrichment'),
 ('PP-Y2-B01','Pendidikan Pancasila','PPK-1',1,'Bab 1 · Aku Patuh Aturan','PP2-BAB1','school_core'),
 ('PP-Y2-B02','Pendidikan Pancasila','PPK-2',2,'Bab 2 · Aku Berperilaku Pancasila','PP2-BAB2','school_core'),
 ('PP-Y2-B03','Pendidikan Pancasila','PPK-3',3,'Bab 3 · Aku dan Teman-Temanku','PP2-BAB3','school_core'),
 ('PP-Y2-B04','Pendidikan Pancasila','PPK-4',4,'Bab 4 · Aku Peduli Lingkungan','PP2-BAB4','school_core'),
 ('SBD-Y2-U01','Seni & Budaya','SBD-01',1,'Unit 1 · Unsur Seni Rupa','CP25-SENI-A','school_support'),
 ('SBD-Y2-U02','Seni & Budaya','SBD-02',2,'Unit 2 · Menggambar dan Berkarya','CP25-SENI-A','school_support'),
 ('SBD-Y2-U03','Seni & Budaya','SBD-03',3,'Unit 3 · Pola, Tekstur dan Kolase','CP25-SENI-A','school_support'),
 ('SBD-Y2-U04','Seni & Budaya','SBD-04',4,'Unit 4 · Bunyi dan Irama Musik','CP25-SENI-A','school_support'),
 ('SBD-Y2-U05','Seni & Budaya','SBD-05',5,'Unit 5 · Gerak dan Ekspresi','CP25-SENI-A','school_support'),
 ('SBD-Y2-U06','Seni & Budaya','SBD-06',6,'Unit 6 · Mengamati dan Menghargai Karya','CP25-SENI-A','school_support')
)
insert into public.curriculum_unit_content
(id,framework_id,outcome_id,subject,grade_level,unit_code,unit_order,unit_title,learning_track,primary_skill_id,skill_ids,source_basis,content_summary,learning_objectives,key_concepts,teaching_sequence,worked_examples,practice_types,common_misconceptions,home_activities,mastery_evidence,content_status)
select s.id,
 case when s.subject='IPAS' then 'BANAFSHA-IPAS-FOUNDATION-2026'
      when s.subject='Pendidikan Pancasila' then 'BANAFSHA-SCHOOLBOOK-CHAPTERS-2026'
      else 'ID-CP-SD-046-2025' end,
 s.outcome_id,s.subject,2,s.id,s.unit_order,s.unit_title,s.learning_track,s.skill_id,jsonb_build_array(s.skill_id),
 case when s.subject='IPAS' then 'BANAFSHA enrichment aligned to Fase A inquiry foundations; not official national IPAS Fase A'
      when s.subject='Seni & Budaya' then 'BANAFSHA learning support aligned to CP Seni Fase A and grade-2 age band'
      else 'Grade 2 chapter map from available skill catalogue; exact Yudhistira edition and printed page mapping must be verified against the physical book' end,
 k.name,
 jsonb_build_array('Memahami konsep inti secara konkret dan melalui contoh dekat dengan kehidupan anak.','Mengidentifikasi informasi penting dan menerapkannya pada situasi baru.','Menjelaskan alasan dengan kalimat sederhana atau gambar.'),
 jsonb_build_array(k.domain,k.name,'Contoh dari rumah, sekolah dan lingkungan sekitar','Mengenali perbedaan antara contoh dan bukan contoh'),
 jsonb_build_array('Pemantik pengalaman sehari-hari','Eksplorasi gambar, benda atau teks pendek','Latihan bertahap dari mudah ke sedang','Aplikasi dalam situasi baru','Refleksi tanpa tekanan'),
 jsonb_build_array('Contoh konkret sesuai topik: anak mengamati, memilih, mengelompokkan atau menjelaskan; jawaban disertai alasan sederhana.'),
 jsonb_build_array('Pengenalan konsep','Pemahaman konteks','Penerapan','Penalaran sederhana','Transfer ke situasi baru'),
 jsonb_build_array('Menyamakan dua konsep yang mirip','Menjawab berdasarkan hafalan tanpa memahami konteks','Mengabaikan informasi penting pada cerita/gambar'),
 jsonb_build_array('Diskusi singkat dengan keluarga','Mengamati contoh di rumah atau lingkungan','Menceritakan kembali satu hal yang dipelajari'),
 jsonb_build_array('Akurasi awal minimal 80% dari beberapa sesi terpisah sebagai indikator sementara, bukan label permanen.','Mampu menjelaskan alasan atau menunjukkan bukti.','Mampu menerapkan konsep pada contoh baru.'),
 'ready'
from src s
join public.skills k on k.skill_id=s.skill_id
on conflict(id) do update set
 outcome_id=excluded.outcome_id,subject=excluded.subject,unit_title=excluded.unit_title,
 primary_skill_id=excluded.primary_skill_id,skill_ids=excluded.skill_ids,
 source_basis=excluded.source_basis,content_summary=excluded.content_summary,
 learning_objectives=excluded.learning_objectives,key_concepts=excluded.key_concepts,
 teaching_sequence=excluded.teaching_sequence,worked_examples=excluded.worked_examples,
 practice_types=excluded.practice_types,common_misconceptions=excluded.common_misconceptions,
 home_activities=excluded.home_activities,mastery_evidence=excluded.mastery_evidence,
 content_status='ready',updated_at=now();
