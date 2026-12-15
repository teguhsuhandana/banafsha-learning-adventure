create table if not exists public.curriculum_reference_books (
 id text primary key, subject text not null, grade_min smallint not null, grade_max smallint not null,
 title text not null, publisher text not null, isbn text, edition text,
 document_type text not null check(document_type in ('student_textbook','teacher_guide','official_learning_resource')),
 source_url text not null, is_official boolean not null default true, notes text not null default '',
 created_at timestamptz not null default now()
);
alter table public.curriculum_reference_books enable row level security;
drop policy if exists "authenticated read curriculum reference books" on public.curriculum_reference_books;
create policy "authenticated read curriculum reference books" on public.curriculum_reference_books for select to authenticated using(true);
grant select on public.curriculum_reference_books to authenticated;
insert into public.curriculum_frameworks(id,title,authority,version_label,source_url,is_official,notes)
values('BANAFSHA-IPAS-FOUNDATION-2026','Pengayaan fondasi sains awal kelas 2','BANAFSHA – rancangan pedagogis internal','Adaptasi 2026; bukan CP resmi Fase A','https://kurikulum.kemendikdasmen.go.id/file/1753929861_manage_file.pdf',false,'IPAS resmi SD/MI pada CP dimulai Fase B. Materi sains awal kelas 2 adalah pengayaan/interdisipliner.')
on conflict(id) do update set notes=excluded.notes;
insert into public.curriculum_reference_books(id,subject,grade_min,grade_max,title,publisher,isbn,edition,document_type,source_url,is_official,notes) values
('SIBI-MAT-KLS2','Matematika',2,2,'Matematika untuk SD/MI Kelas II','Kementerian Pendidikan, Kebudayaan, Riset, dan Teknologi','978-602-427-915-8','Edisi 1','student_textbook','https://buku.kemendikdasmen.go.id/katalog/Matematika-untuk-SDMI-Kelas-Ii',true,'Katalog resmi SIBI; penulis Dara Retno dan Wulan Rasfaniwaty.'),
('SIBI-PP-KLS2','Pendidikan Pancasila',2,2,'Pendidikan Pancasila untuk SD/MI Kelas II','Pusat Perbukuan','978-623-194-630-0','Edisi 1','student_textbook','https://buku.kemendikdasmen.go.id/katalog/pendidikan-pancasila-untuk-sdmi-kelas-ii',true,'Buku siswa resmi yang sama dengan sumber unggahan pengguna; penulis Shofia Nurun Alanur S, Resha Hadi Sucipto, Soeharti.'),
('SIBI-BI-KLS2','Bahasa Indonesia',2,2,'Bahasa Indonesia Keluargaku Unik untuk SD/MI Kelas II (Edisi Revisi)','Pusat Kurikulum dan Perbukuan','978-623-388-133-3','Edisi 1','student_textbook','https://buku.kemendikdasmen.go.id/katalog/bahasa-indonesia-keluargaku-unik-untuk-sd-mi-kelas-ii-edisi-revisi',true,'Buku siswa resmi SIBI; penulis Eni Priyanti dan Widjati Hartiningtyas.'),
('SIBI-SENIRUPA-GURU-KLS2','Seni & Budaya',2,2,'Panduan Guru Seni Rupa untuk SD Kelas II','Kementerian Pendidikan dan Kebudayaan','978-602-244-667-5','Edisi 1','teacher_guide','https://buku.kemendikdasmen.go.id/hasil-penilaian/0f02624c-1a4f-451a-a745-9390ecc64fb7?type=btp',true,'Rujukan guru resmi; bukan buku siswa. Cabang seni di sekolah perlu dikonfirmasi.'),
('SIBI-ENG-KLS3','English',3,3,'Bahasa Inggris: English for Nusantara Kids untuk SD/MI Kelas III','Pusat Kurikulum dan Perbukuan','978-623-388-242-2','Edisi 1','student_textbook','https://buku.kemendikdasmen.go.id/katalog/bahasa-inggris-english-for-nusantara-kids-untuk-sd-mi-kelas-iii',true,'Buku siswa resmi; ini buku kurikulum sekolah, bukan buku GEYL LIA.'),
('SIBI-IPAS-KLS3','IPAS',3,3,'Ilmu Pengetahuan Alam dan Sosial untuk SD/MI Kelas III (Edisi Revisi)','Pusat Perbukuan','978-634-00-2163-9','Edisi revisi','student_textbook','https://buku.kemendikdasmen.go.id/katalog/ilmu-pengetahuan-alam-dan-sosial-untuk-sdmi-kelas-iii-edisi-revisi',true,'Buku siswa resmi; penulis Aldilla Kusumawardhani, Kristianti Fatimah, Nur Ilmi Setianingsih.')
on conflict(id) do update set title=excluded.title,publisher=excluded.publisher,isbn=excluded.isbn,edition=excluded.edition,document_type=excluded.document_type,source_url=excluded.source_url,is_official=excluded.is_official,notes=excluded.notes;
update public.curriculum_outcomes set framework_id='BANAFSHA-IPAS-FOUNDATION-2026' where id='IPAS-PRE-A2';
select set_config('request.jwt.claim.sub',(select owner_id::text from public.material_sources where id='f7818676-5a3a-4685-8ee0-4f1a47413563'),true);
update public.material_sources set source_url='https://buku.kemendikdasmen.go.id/katalog/pendidikan-pancasila-untuk-sdmi-kelas-ii',source_document_title='Pendidikan Pancasila untuk SD/MI Kelas II',source_authority='Pusat Perbukuan – Kemendikdasmen',source_is_official=true where id='f7818676-5a3a-4685-8ee0-4f1a47413563';
