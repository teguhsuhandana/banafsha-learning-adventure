-- Chapter-level mapping for the uploaded official Grade 2 Pancasila student textbook.
insert into public.curriculum_frameworks(id,title,authority,version_label,source_url,is_official,notes)
values('BANAFSHA-SCHOOLBOOK-CHAPTERS-2026','Peta bab buku sekolah kelas II untuk sinkronisasi BANAFSHA','BANAFSHA – pemetaan operasional dari buku teks resmi','Pemetaan bab 2026; bukan CP resmi','https://buku.kemendikdasmen.go.id/katalog/pendidikan-pancasila-untuk-sdmi-kelas-ii',false,'Judul, ringkasan, dan rentang halaman diambil dari outline ekstraksi buku siswa Pendidikan Pancasila kelas II terbitan Pusat Perbukuan. Digunakan sebagai peta bab untuk tautan progres; bukan pengganti CP atau ATP sekolah.')
on conflict(id) do update set notes=excluded.notes;
insert into public.curriculum_outcomes(id,framework_id,subject,phase,grade_min,grade_max,element,outcome_title,outcome_summary,source_page,source_url,is_official,sort_order)
values
('PP2-BAB1','BANAFSHA-SCHOOLBOOK-CHAPTERS-2026','Pendidikan Pancasila','A',2,2,'Aturan keluarga dan kedisiplinan','Bab 1 – Aku Patuh Aturan','Memahami aturan keluarga sebagai tata tertib bersama; mengenali contoh aturan kebersihan, makan, bermain, dan belajar; menjelaskan manfaat disiplin serta menunjukkan perilaku taat aturan di rumah.','Halaman 2–36','https://buku.kemendikdasmen.go.id/katalog/pendidikan-pancasila-untuk-sdmi-kelas-ii',false,1),
('PP2-BAB2','BANAFSHA-SCHOOLBOOK-CHAPTERS-2026','Pendidikan Pancasila','A',2,2,'Lambang negara dan nilai Pancasila','Bab 2 – Aku Berperilaku Pancasila','Mengenali Garuda Pancasila, bunyi dan arti sila, contoh penerapan nilai Pancasila di rumah/sekolah, dan tokoh perumus Pancasila.','Halaman 37–76','https://buku.kemendikdasmen.go.id/katalog/pendidikan-pancasila-untuk-sdmi-kelas-ii',false,2),
('PP2-BAB3','BANAFSHA-SCHOOLBOOK-CHAPTERS-2026','Pendidikan Pancasila','A',2,2,'Identitas dan keberagaman','Bab 3 – Aku dan Teman-Temanku','Menghargai perbedaan hobi dan ciri fisik, mengenali keberagaman agama/kepercayaan serta simbolnya, dan berinteraksi dengan teman secara saling menghormati.','Halaman 77–126','https://buku.kemendikdasmen.go.id/katalog/pendidikan-pancasila-untuk-sdmi-kelas-ii',false,3),
('PP2-BAB4','BANAFSHA-SCHOOLBOOK-CHAPTERS-2026','Pendidikan Pancasila','A',2,2,'Kepedulian lingkungan dan kerja sama','Bab 4 – Aku Peduli Lingkungan','Mengenali akibat kerusakan lingkungan, menunjukkan kepedulian, serta bekerja sama menjaga kebersihan dan kelestarian lingkungan rumah dan sekolah.','Halaman 127–162','https://buku.kemendikdasmen.go.id/katalog/pendidikan-pancasila-untuk-sdmi-kelas-ii',false,4)
on conflict(id) do update set outcome_title=excluded.outcome_title,outcome_summary=excluded.outcome_summary,source_page=excluded.source_page,source_url=excluded.source_url;
select set_config('request.jwt.claim.sub',(select owner_id::text from public.material_sources where id='f7818676-5a3a-4685-8ee0-4f1a47413563'),true);
insert into public.material_curriculum_alignments(owner_id,material_id,outcome_id,alignment_type,coverage_status,rationale,source_section,confidence)
select m.owner_id,m.id,v.outcome_id,'core','proposed',v.rationale,v.source_section,v.confidence
from public.material_sources m
cross join (values
('PP2-BAB1','Bab 1 Aku Patuh Aturan','Bab ini membangun kompetensi aturan dan kedisiplinan yang menjadi bagian dari penerapan nilai Pancasila di lingkungan terdekat.',0.97::numeric),
('PP2-BAB2','Bab 2 Aku Berperilaku Pancasila','Bab ini secara langsung mengembangkan pengenalan lambang negara, sila, dan perilaku sesuai nilai Pancasila.',0.99::numeric),
('PP2-BAB3','Bab 3 Aku dan Teman-Temanku','Bab ini mendukung kompetensi identitas, keberagaman, saling menghormati, dan hidup bersama.',0.97::numeric),
('PP2-BAB4','Bab 4 Aku Peduli Lingkungan','Bab ini mendukung kepedulian lingkungan dan kerja sama sebagai praktik nilai Pancasila.',0.97::numeric)
) as v(outcome_id,source_section,rationale,confidence)
where m.id='f7818676-5a3a-4685-8ee0-4f1a47413563'
on conflict(material_id,outcome_id,alignment_type) do update set rationale=excluded.rationale,source_section=excluded.source_section,confidence=excluded.confidence,coverage_status='proposed';
update public.material_curriculum_alignments set source_section=case outcome_id
when 'GEYL-L1' then 'Level 1A–1B · hlm. 2'
when 'GEYL-L2' then 'Level 2A–2B · hlm. 3'
when 'GEYL-L3' then 'Level 3A–3B · hlm. 3'
when 'GEYL-L4' then 'Level 4A–4B · hlm. 4'
when 'GEYL-L5' then 'Level 5A–5B · hlm. 5'
when 'GEYL-L6' then 'Level 6A–6B · hlm. 5'
else source_section end
where material_id='40be20a4-34a3-4ab8-be44-a71c8c32f199' and outcome_id like 'GEYL-L%';

update public.curriculum_frameworks set notes='Halaman resmi LIA menyatakan GEYL untuk SD kelas 1–6; Level 1–3 untuk kelas 1–3 dan Level 4–6 untuk kelas 4–6; mengintegrasikan listening, speaking, reading, writing; memakai Share With Friends dan Quest Learning; setiap level 3 bulan/22 sesi; ada mid-test tiap 3 bulan, final test tiap 6 bulan, performance harian, serta tes penempatan sebelum mulai. Ini informasi program publik, bukan silabus unit/buku lengkap.'
where id='LIA-GEYL-PUBLIC-2026';
insert into public.curriculum_reference_books(id,subject,grade_min,grade_max,title,publisher,isbn,edition,document_type,source_url,is_official,notes)
values('LIA-GEYL-SHARE-WITH-FRIENDS','English',1,6,'Share With Friends – seri bahan ajar program GEYL','Macmillan Education',null,'Diadopsi LB LIA pada 2026','official_learning_resource','https://lia.or.id/2026/05/lembaga-bahasa-lia-jalin-kerja-sama-dengan-periplus-untuk-adopsi-buku-share-with-friends-pada-program-geyl/',true,'Yayasan LIA mengumumkan Share With Friends menggantikan Story Central untuk program GEYL pada 25 Mei 2026. Ini bahan ajar kursus LIA, bukan buku teks kurikulum nasional dan bukan silabus rinci semua unit.')
on conflict(id) do update set title=excluded.title,publisher=excluded.publisher,edition=excluded.edition,document_type=excluded.document_type,source_url=excluded.source_url,is_official=excluded.is_official,notes=excluded.notes;
