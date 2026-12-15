-- Curriculum alignment engine: official CP anchors, explicit learning tracks, and traceable question outcomes.
create table if not exists public.curriculum_frameworks (
  id text primary key, title text not null, authority text not null, document_number text,
  version_label text not null, effective_date date, source_url text not null,
  is_official boolean not null default false, notes text not null default '', created_at timestamptz not null default now()
);
create table if not exists public.curriculum_outcomes (
  id text primary key, framework_id text not null references public.curriculum_frameworks(id) on delete restrict,
  subject text not null, phase text not null check (phase in ('A','B','C')),
  grade_min smallint not null check (grade_min between 1 and 6),
  grade_max smallint not null check (grade_max between grade_min and 6),
  element text not null default 'Terpadu', outcome_title text not null, outcome_summary text not null,
  source_page text, source_url text, is_official boolean not null default true,
  sort_order integer not null default 0, created_at timestamptz not null default now(),
  unique(framework_id,subject,phase,element,outcome_title)
);
create table if not exists public.material_curriculum_alignments (
  id uuid primary key default gen_random_uuid(), owner_id uuid not null default auth.uid(),
  material_id uuid not null references public.material_sources(id) on delete cascade,
  outcome_id text not null references public.curriculum_outcomes(id) on delete restrict,
  alignment_type text not null check(alignment_type in ('core','support','enrichment','prerequisite')),
  coverage_status text not null default 'proposed' check(coverage_status in ('proposed','reviewed','approved','not_aligned')),
  rationale text not null default '', source_section text not null default '',
  confidence numeric(4,3) check(confidence between 0 and 1),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique(material_id,outcome_id,alignment_type)
);
alter table public.material_sources
  add column if not exists grade_min smallint, add column if not exists grade_max smallint,
  add column if not exists material_role text not null default 'school_core',
  add column if not exists source_authority text, add column if not exists source_url text,
  add column if not exists source_document_title text,
  add column if not exists framework_id text references public.curriculum_frameworks(id) on delete set null,
  add column if not exists source_is_official boolean not null default false,
  add column if not exists alignment_status text not null default 'unmapped';
alter table public.custom_learning_topics
  add column if not exists grade_min smallint, add column if not exists grade_max smallint,
  add column if not exists learning_track text not null default 'school_support',
  add column if not exists placement_required boolean not null default false;
alter table public.questions
  add column if not exists curriculum_outcome_id text references public.curriculum_outcomes(id) on delete set null,
  add column if not exists source_section text;
create index if not exists curriculum_outcomes_subject_phase_idx on public.curriculum_outcomes(subject,phase,grade_min,grade_max);
create index if not exists material_sources_alignment_idx on public.material_sources(subject,alignment_status,extraction_status);
create index if not exists material_curriculum_alignments_material_idx on public.material_curriculum_alignments(material_id);
create index if not exists questions_curriculum_outcome_idx on public.questions(curriculum_outcome_id);
alter table public.curriculum_frameworks enable row level security;
alter table public.curriculum_outcomes enable row level security;
alter table public.material_curriculum_alignments enable row level security;
drop policy if exists "authenticated read curriculum frameworks" on public.curriculum_frameworks;
create policy "authenticated read curriculum frameworks" on public.curriculum_frameworks for select to authenticated using(true);
drop policy if exists "authenticated read curriculum outcomes" on public.curriculum_outcomes;
create policy "authenticated read curriculum outcomes" on public.curriculum_outcomes for select to authenticated using(true);
drop policy if exists "parents manage own material alignments" on public.material_curriculum_alignments;
create policy "parents manage own material alignments" on public.material_curriculum_alignments for all to authenticated
using(owner_id=auth.uid() and exists(select 1 from public.material_sources m where m.id=material_id and m.owner_id=auth.uid()))
with check(owner_id=auth.uid() and exists(select 1 from public.material_sources m where m.id=material_id and m.owner_id=auth.uid()));
grant select on public.curriculum_frameworks, public.curriculum_outcomes to authenticated;
grant select,insert,update,delete on public.material_curriculum_alignments to authenticated;

insert into public.curriculum_frameworks(id,title,authority,document_number,version_label,effective_date,source_url,is_official,notes) values
('ID-CP-SD-046-2025','Capaian Pembelajaran SD/MI – Keputusan Kepala BSKAP Nomor 046/H/KR/2025','Kemendikdasmen – BSKAP','046/H/KR/2025','CP 2025; fase A–C','2025-07-16','https://kurikulum.kemendikdasmen.go.id/file/1753929861_manage_file.pdf',true,'Fase A kelas I–II; B kelas III–IV; C kelas V–VI. Keputusan BKPDM 020/2026 hanya mengubah CP Agama dan Budi Pekerti; mapel lain tetap memakai CP ini.'),
('LIA-GEYL-PUBLIC-2026','General English for Young Learners – informasi program publik LIA','Lembaga Bahasa LIA / Yayasan LIA',null,'Informasi program publik 2026','2026-05-25','https://lblia.com/kursus-bahasa-inggris-anak-sd/',true,'Bukan silabus lengkap. Mengonfirmasi sasaran SD kelas 1–6, empat skills, Quest Learning, Share With Friends, urutan level, placement test, dan evaluasi.'),
('BANAFSHA-GEYL-PATH-2026','Peta progres GEYL adaptif BANAFSHA Level 1–6','BANAFSHA – rancangan pedagogis internal',null,'Adaptasi 2026; bukan silabus resmi LIA',null,'https://lblia.com/kursus-bahasa-inggris-anak-sd/',false,'Disusun dari katalog unggahan dan informasi publik LIA; bukan silabus resmi LIA. Level harus ditentukan melalui placement.'),
('BANAFSHA-IPAS-FOUNDATION-2026','Pengayaan fondasi sains awal kelas 2','BANAFSHA – rancangan pedagogis internal',null,'Adaptasi 2026; bukan CP resmi Fase A',null,'https://kurikulum.kemendikdasmen.go.id/file/1753929861_manage_file.pdf',false,'IPAS resmi SD/MI pada CP dimulai Fase B. Materi sains awal kelas 2 diberi label pengayaan/interdisipliner.')
on conflict(id) do update set title=excluded.title,authority=excluded.authority,document_number=excluded.document_number,version_label=excluded.version_label,effective_date=excluded.effective_date,source_url=excluded.source_url,is_official=excluded.is_official,notes=excluded.notes;

insert into public.curriculum_outcomes(id,framework_id,subject,phase,grade_min,grade_max,element,outcome_title,outcome_summary,source_page,source_url,is_official,sort_order) values
('CP25-MAT-A','ID-CP-SD-046-2025','Matematika','A',1,2,'Bilangan, aljabar, pengukuran, geometri, data','Fondasi numerasi Fase A','Memahami bilangan dan operasi awal, pola, pengukuran, bentuk/ruang, serta data melalui benda konkret, gambar, dan konteks keseharian. Ringkasan operasional CP.','Lampiran II – Matematika Fase A','https://kurikulum.kemendikdasmen.go.id/file/1753929861_manage_file.pdf',true,10),
('CP25-MAT-B','ID-CP-SD-046-2025','Matematika','B',3,4,'Bilangan, aljabar, pengukuran, geometri, data','Pengembangan numerasi Fase B','Memperluas bilangan dan operasi, pola/relasi, pengukuran, geometri, dan data melalui pemecahan masalah serta penjelasan strategi. Ringkasan operasional CP.','Lampiran II – Matematika Fase B','https://kurikulum.kemendikdasmen.go.id/file/1753929861_manage_file.pdf',true,20),
('CP25-MAT-C','ID-CP-SD-046-2025','Matematika','C',5,6,'Bilangan, aljabar, pengukuran, geometri, data','Penalaran numerasi Fase C','Memantapkan operasi bilangan kompleks, pecahan/desimal, rasio, pengukuran, geometri, dan interpretasi data untuk memecahkan masalah. Ringkasan operasional CP.','Lampiran II – Matematika Fase C','https://kurikulum.kemendikdasmen.go.id/file/1753929861_manage_file.pdf',true,30),
('CP25-BI-A','ID-CP-SD-046-2025','Bahasa Indonesia','A',1,2,'Menyimak, membaca-memirsa, berbicara-mempresentasikan, menulis','Literasi dasar Fase A','Memahami informasi dari teks aural dan percakapan tentang diri, keluarga, dan lingkungan; membangun kosakata; membaca/memirsa teks sederhana; menyampaikan gagasan; dan menulis permulaan bertahap.','Panduan Bahasa Indonesia 2025 Fase A','https://repositori.kemendikdasmen.go.id/33598/1/4.%20Panduan%20Mata%20Pelajaran%20Bahasa%20Indonesia_16_09_2025_Revisi%203.pdf',true,10),
('CP25-BI-B','ID-CP-SD-046-2025','Bahasa Indonesia','B',3,4,'Menyimak, membaca-memirsa, berbicara-mempresentasikan, menulis','Pengembangan literasi Fase B','Memahami informasi dan gagasan dari teks lisan, visual, dan tulis; membaca dan memahami isi; berdiskusi/mempresentasikan; serta menulis teks sederhana dengan struktur sesuai.','Lampiran II – Bahasa Indonesia Fase B','https://kurikulum.kemendikdasmen.go.id/file/1753929861_manage_file.pdf',true,20),
('CP25-BI-C','ID-CP-SD-046-2025','Bahasa Indonesia','C',5,6,'Menyimak, membaca-memirsa, berbicara-mempresentasikan, menulis','Literasi kritis Fase C','Mengolah informasi dari berbagai teks, membedakan fakta dan pendapat, menyampaikan argumen, dan menghasilkan teks terstruktur sesuai tujuan/pembaca. Ringkasan operasional CP.','Lampiran II – Bahasa Indonesia Fase C','https://kurikulum.kemendikdasmen.go.id/file/1753929861_manage_file.pdf',true,30),
('CP25-PP-A','ID-CP-SD-046-2025','Pendidikan Pancasila','A',1,2,'Pancasila, aturan, identitas, keberagaman, kerja sama','Nilai Pancasila dalam lingkungan dekat','Mengenal simbol dan sila Pancasila serta penerapannya; aturan keluarga/sekolah; identitas dan perbedaan; kerja sama dalam keberagaman; dan kepedulian lingkungan.','Lampiran II – Pendidikan Pancasila Fase A','https://kurikulum.kemendikdasmen.go.id/file/1753929861_manage_file.pdf',true,10),
('CP25-PP-B','ID-CP-SD-046-2025','Pendidikan Pancasila','B',3,4,'Pancasila, konstitusi, Bhinneka Tunggal Ika, NKRI','Penerapan nilai dan hidup bernegara Fase B','Memahami nilai Pancasila, aturan/hak-kewajiban, menghargai keberagaman, musyawarah, serta identitas dan lingkungan sebagai bagian NKRI. Ringkasan operasional CP.','Lampiran II – Pendidikan Pancasila Fase B','https://kurikulum.kemendikdasmen.go.id/file/1753929861_manage_file.pdf',true,20),
('CP25-PP-C','ID-CP-SD-046-2025','Pendidikan Pancasila','C',5,6,'Pancasila, konstitusi, Bhinneka Tunggal Ika, NKRI','Penalaran kewargaan Fase C','Memahami Pancasila, norma/aturan dan tanggung jawab, keberagaman, persatuan, musyawarah, serta partisipasi menjaga lingkungan dan NKRI. Ringkasan operasional CP.','Lampiran II – Pendidikan Pancasila Fase C','https://kurikulum.kemendikdasmen.go.id/file/1753929861_manage_file.pdf',true,30),
('CP25-IPAS-B','ID-CP-SD-046-2025','IPAS','B',3,4,'Pemahaman IPAS dan keterampilan proses','Eksplorasi alam dan sosial Fase B','Mengamati fenomena alam/sosial, mengajukan pertanyaan, melakukan penyelidikan sederhana, mengolah informasi, menarik kesimpulan, dan mengomunikasikan temuan. Ringkasan operasional CP.','Lampiran II – IPAS Fase B','https://kurikulum.kemendikdasmen.go.id/file/1753929861_manage_file.pdf',true,20),
('CP25-IPAS-C','ID-CP-SD-046-2025','IPAS','C',5,6,'Pemahaman IPAS dan keterampilan proses','Penyelidikan dan penjelasan sistem Fase C','Mengembangkan penjelasan berbasis bukti tentang sistem alam, makhluk hidup, energi, bumi, masyarakat dan interaksi manusia-lingkungan; merancang penyelidikan dan mengomunikasikan hasil.','Lampiran II – IPAS Fase C','https://kurikulum.kemendikdasmen.go.id/file/1753929861_manage_file.pdf',true,30),
('CP25-SENI-A','ID-CP-SD-046-2025','Seni & Budaya','A',1,2,'Seni sesuai cabang sekolah','Eksplorasi dan ekspresi seni Fase A','Mengamati, mengalami, mengeksplorasi media/gerak/bunyi/cerita, mengekspresikan gagasan sederhana, dan merefleksikan karya sesuai cabang seni yang diajarkan sekolah.','Lampiran II – Seni dan Budaya Fase A','https://kurikulum.kemendikdasmen.go.id/file/1753929861_manage_file.pdf',true,10),
('CP25-SENI-B','ID-CP-SD-046-2025','Seni & Budaya','B',3,4,'Seni sesuai cabang sekolah','Praktik dan apresiasi seni Fase B','Mengembangkan eksplorasi, penciptaan, apresiasi, refleksi, dan komunikasi karya dengan teknik/media lebih beragam sesuai cabang seni sekolah.','Lampiran II – Seni dan Budaya Fase B','https://kurikulum.kemendikdasmen.go.id/file/1753929861_manage_file.pdf',true,20),
('CP25-SENI-C','ID-CP-SD-046-2025','Seni & Budaya','C',5,6,'Seni sesuai cabang sekolah','Kreasi dan refleksi karya Fase C','Merancang dan menghasilkan karya lebih mandiri, menggunakan proses artistik, merefleksikan pilihan kreatif, serta mempertimbangkan makna/dampak karya.','Lampiran II – Seni dan Budaya Fase C','https://kurikulum.kemendikdasmen.go.id/file/1753929861_manage_file.pdf',true,30),
('CP25-ENG-B','ID-CP-SD-046-2025','English','B',3,4,'Listening-speaking, reading-viewing, writing-presenting','Komunikasi dasar bahasa Inggris Fase B','Memahami/merespons teks lisan atau multimodal sederhana; memahami teks tulis pendek sederhana; mengomunikasikan gagasan dalam teks tulis pendek atau multimodal. Acuan Fase B–C setara A1 CEFR.','Lampiran II – Bahasa Inggris Fase B','https://kurikulum.kemendikdasmen.go.id/file/1753929861_manage_file.pdf',true,20),
('CP25-ENG-C','ID-CP-SD-046-2025','English','C',5,6,'Listening-speaking, reading-viewing, writing-presenting','Pengembangan komunikasi bahasa Inggris Fase C','Memahami alur, gagasan utama dan rincian teks sederhana; merespons lisan; memahami teks pendek; menyampaikan ide/pengalaman dalam teks tulis sederhana atau multimodal. Acuan Fase B–C setara A1 CEFR.','Lampiran II – Bahasa Inggris Fase C','https://kurikulum.kemendikdasmen.go.id/file/1753929861_manage_file.pdf',true,30),
('GEYL-L1','BANAFSHA-GEYL-PATH-2026','English','A',1,1,'Pre-A1 foundation','Level 1 – bunyi, huruf, dan bahasa diri','Mengenali bunyi/huruf dan kosakata sangat dekat dengan anak; memahami instruksi kelas, salam, nama, keluarga, angka, warna, dan benda sekitar melalui gambar, gerak, lagu, dan ujaran pendek. Adaptasi BANAFSHA, bukan silabus resmi LIA.',null,'https://lblia.com/kursus-bahasa-inggris-anak-sd/',false,1),
('GEYL-L2','BANAFSHA-GEYL-PATH-2026','English','A',2,2,'Pre-A1 expansion','Level 2 – kosakata dan kalimat sederhana','Memperluas kosakata tentang rutinitas, perasaan, pakaian, cuaca, makanan, hewan, rumah dan waktu; memahami serta menggunakan pola kalimat pendek dalam konteks nyata. Adaptasi BANAFSHA, bukan silabus resmi LIA.',null,'https://lblia.com/kursus-bahasa-inggris-anak-sd/',false,2),
('GEYL-L3','BANAFSHA-GEYL-PATH-2026','English','B',3,3,'A1 bridge','Level 3 – komunikasi sehari-hari dan literasi awal','Menggunakan ungkapan dan kalimat sederhana untuk rutinitas, hobi, sekolah, tempat, arah, transportasi dan pekerjaan; membaca/menyimak teks pendek dan meresponsnya. Adaptasi BANAFSHA.',null,'https://lblia.com/kursus-bahasa-inggris-anak-sd/',false,3),
('GEYL-L4','BANAFSHA-GEYL-PATH-2026','English','B',4,4,'A1 development','Level 4 – pengalaman dan teks kontekstual','Mengembangkan pemahaman dan produksi ujaran/teks pendek tentang pengalaman, liburan, alam, kesehatan, makanan, dan teknologi; mulai memakai bentuk lampau sederhana sesuai kesiapan. Adaptasi BANAFSHA.',null,'https://lblia.com/kursus-bahasa-inggris-anak-sd/',false,4),
('GEYL-L5','BANAFSHA-GEYL-PATH-2026','English','C',5,5,'A1+ extension','Level 5 – ide, penjelasan, dan proyek','Memahami dan menyampaikan ide tentang rencana, lingkungan, festival, sains, tokoh, seni dan olahraga; menghasilkan tulisan pendek dan proyek multimodal dengan dukungan. Adaptasi BANAFSHA.',null,'https://lblia.com/kursus-bahasa-inggris-anak-sd/',false,5),
('GEYL-L6','BANAFSHA-GEYL-PATH-2026','English','C',6,6,'A1+ transition','Level 6 – komunikasi terpadu dan kesiapan SMP','Mengintegrasikan listening, speaking, reading dan writing pada tema kehidupan, eksplorasi, media, budaya dan inovasi; memahami gagasan utama/rincian serta menghasilkan teks dan presentasi sederhana. Adaptasi BANAFSHA.',null,'https://lblia.com/kursus-bahasa-inggris-anak-sd/',false,6),
('IPAS-PRE-A2','BANAFSHA-IPAS-FOUNDATION-2026','IPAS','A',2,2,'Pengamatan lingkungan dan sains awal','Fondasi pengamatan alam Fase A – pengayaan','Mengenali dan mengelompokkan makhluk hidup/benda, kebutuhan dasar, tubuh dan pancaindra, sifat bahan, cuaca, air, serta kebiasaan menjaga lingkungan melalui observasi dan aktivitas konkret. Ini jalur pengayaan BANAFSHA; bukan CP IPAS resmi Fase A.','https://kurikulum.kemendikdasmen.go.id/file/1753929861_manage_file.pdf',false,1)
on conflict(id) do update set outcome_title=excluded.outcome_title,outcome_summary=excluded.outcome_summary,grade_min=excluded.grade_min,grade_max=excluded.grade_max,source_page=excluded.source_page,source_url=excluded.source_url,is_official=excluded.is_official;

-- Correct two duplicate records of the same official Pancasila source without deleting either.
select set_config('request.jwt.claim.sub',(select owner_id::text from public.material_sources where id='f7818676-5a3a-4685-8ee0-4f1a47413563'),true);
update public.material_sources set subject='Pendidikan Pancasila',skill_id='CUSTOM-bb485543-7f67-4df6-ac7c-11aa163e0fd4',
source_authority='Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi',
source_document_title='Pendidikan Pancasila untuk SD/MI Kelas II',source_is_official=true,grade_min=2,grade_max=2,
material_role='school_core',framework_id='ID-CP-SD-046-2025',alignment_status='needs_alignment',
extraction_status='needs_review',approved_at=null,
extraction_notes=coalesce(extraction_notes,'[]'::jsonb)||jsonb_build_array('Klasifikasi dikoreksi: file ini adalah Pendidikan Pancasila, bukan English. Teks 87.008 karakter perlu diperiksa orang tua sebelum disetujui.')
where id='f7818676-5a3a-4685-8ee0-4f1a47413563';
update public.material_sources set extraction_status='needs_review',approved_at=null,alignment_status='blocked_incomplete',
extraction_notes=coalesce(extraction_notes,'[]'::jsonb)||jsonb_build_array('Persetujuan sebelumnya dibatalkan karena ekstraksi hanya 28.128 karakter dan berhenti di tengah halaman 57. Gunakan rekaman hasil pembacaan lengkap 87.008 karakter.')
where id='e6527fd9-d2eb-436d-8689-7ce1840a0166';
update public.material_sources set source_authority='Lembaga Bahasa LIA / Yayasan LIA',
source_document_title='Katalog kurikulum GEYL (peta materi yang diunggah pengguna)',
source_url='https://lblia.com/kursus-bahasa-inggris-anak-sd/',source_is_official=false,grade_min=1,grade_max=6,
material_role='enrichment',framework_id='LIA-GEYL-PUBLIC-2026',alignment_status='proposed'
where id='40be20a4-34a3-4ab8-be44-a71c8c32f199';
update public.custom_learning_topics set name='GEYL LIA – pengayaan bahasa Inggris SD kelas 1–6 (placement-based)',
grade_min=1,grade_max=6,learning_track='enrichment',placement_required=true
where id='CUSTOM-8105ab07-c23c-400b-8eb0-bd44d75bb10d';
update public.custom_learning_topics set grade_min=2,grade_max=2,learning_track='school_core',placement_required=false
where id='CUSTOM-bb485543-7f67-4df6-ac7c-11aa163e0fd4';

insert into public.material_curriculum_alignments(owner_id,material_id,outcome_id,alignment_type,coverage_status,rationale,source_section,confidence)
select m.owner_id,m.id,v.outcome_id,v.alignment_type,'proposed',v.rationale,v.source_section,v.confidence
from public.material_sources m
cross join (values
('f7818676-5a3a-4685-8ee0-4f1a47413563'::text,'CP25-PP-A','core','Buku kelas II membahas aturan, nilai Pancasila, keberagaman teman, dan kepedulian lingkungan yang beririsan dengan CP Fase A. Menunggu pemeriksaan outline/halaman.','Bab 1–4',0.98::numeric),
('40be20a4-34a3-4ab8-be44-a71c8c32f199','GEYL-L1','enrichment','Pengayaan Pre-A1; Fase A Bahasa Inggris bukan CP wajib. Adaptasi BANAFSHA dari katalog, bukan silabus resmi LIA.','Level 1A–1B',0.70::numeric),
('40be20a4-34a3-4ab8-be44-a71c8c32f199','GEYL-L2','enrichment','Pengayaan Pre-A1; bukan pengganti literasi Bahasa Indonesia Fase A.','Level 2A–2B',0.70::numeric),
('40be20a4-34a3-4ab8-be44-a71c8c32f199','GEYL-L3','enrichment','Jembatan menuju CP Bahasa Inggris Fase B; wajib placement check dan pemeriksaan unit.','Level 3A–3B',0.78::numeric),
('40be20a4-34a3-4ab8-be44-a71c8c32f199','CP25-ENG-B','support','Pemetaan pendukung Fase B; cek unit-level, bukan seluruh katalog otomatis dianggap selaras.','Level 3–4; verifikasi unit',0.65::numeric),
('40be20a4-34a3-4ab8-be44-a71c8c32f199','GEYL-L4','enrichment','Pengayaan kelas IV; cek tingkat kesulitan tiap unit terhadap kemampuan anak.','Level 4A–4B',0.70::numeric),
('40be20a4-34a3-4ab8-be44-a71c8c32f199','GEYL-L5','enrichment','Pengayaan kelas V; buka setelah prasyarat Fase B dikuasai.','Level 5A–5B',0.70::numeric),
('40be20a4-34a3-4ab8-be44-a71c8c32f199','GEYL-L6','enrichment','Pengayaan kelas VI dan transisi SMP; tidak otomatis setara CEFR tertentu.','Level 6A–6B',0.70::numeric),
('40be20a4-34a3-4ab8-be44-a71c8c32f199','CP25-ENG-C','support','Pemetaan pendukung Fase C; perlu verifikasi per sublevel dan bukti kompetensi.','Level 5–6; verifikasi unit',0.65::numeric)
) as v(material_id,outcome_id,alignment_type,rationale,source_section,confidence) on m.id::text=v.material_id
on conflict(material_id,outcome_id,alignment_type) do update set rationale=excluded.rationale,source_section=excluded.source_section,confidence=excluded.confidence,coverage_status='proposed';

update public.skills set grade_level=3 where skill_id in ('MTH-I01','MTH-I02','MTH-I03','MTH-I04','MTH-I05','ENG-I01','ENG-I02','ENG-I03');
update public.questions set curriculum_outcome_id='CP25-MAT-A' where subject='Matematika' and skill_id in ('MTH-01','MTH-02','MTH-03','MTH-04','MTH-05','MTH-06','MTH-07','MTH-08','MTH-09','MTH-10','MTH-11','MTH-12','MTH-13');
update public.questions set curriculum_outcome_id='CP25-MAT-B' where subject='Matematika' and skill_id in ('MTH-I01','MTH-I02','MTH-I03','MTH-I04','MTH-I05');
update public.questions set curriculum_outcome_id='CP25-BI-A' where subject='Bahasa Indonesia' and skill_id in ('IND-1','IND-2','IND-3','IND-4','IND-5','IND-6','IND-7','IND-8');
update public.questions set curriculum_outcome_id='CP25-PP-A' where subject='Pendidikan Pancasila' and skill_id in ('PPK-1','PPK-2','PPK-3','PPK-4');
update public.questions set curriculum_outcome_id='CP25-SENI-A' where subject='Seni & Budaya' and skill_id in ('SBD-01','SBD-02','SBD-03','SBD-04','SBD-05','SBD-06');
update public.questions set curriculum_outcome_id='IPAS-PRE-A2' where subject='IPAS' and skill_id in ('IPAS-01','IPAS-02','IPAS-03','IPAS-04','IPAS-05','IPAS-06');
update public.questions set curriculum_outcome_id='GEYL-L1' where subject='English' and skill_id in ('ENG-U1-01','ENG-U1-02','ENG-U2-01','ENG-U3-01','ENG-PH-01','CUSTOM-10d1b7b0-4b9c-42c5-8671-fc5bb85beabf');
update public.questions set curriculum_outcome_id='GEYL-L3' where subject='English' and skill_id in ('ENG-I01','ENG-I02','ENG-I03');
