-- Local-content reference for West Java; included as optional pending school confirmation.
insert into public.curriculum_reference_books
(id,subject,grade_min,grade_max,title,publisher,isbn,edition,document_type,source_url,is_official,notes)
values
('YUDH-SUNDA-KLS2','Bahasa Sunda',2,2,'Diajar Basa Sunda 2 SD/MI','Yudhistira Ghalia Indonesia','978-623-257-899-9','136 halaman; tahun edisi perlu dicocokkan dengan buku fisik','student_textbook','https://buy.yudhistira-gi.co.id/product/diajar-basa-sunda-2-sdmi',true,'Produk resmi Yudhistira kelas 2, kode buku G 1351122, ISBN 978-623-257-899-9, 136 halaman. Muatan lokal Jawa Barat; jadikan referensi jika sekolah anak memang menggunakan buku Basa Sunda ini.')
on conflict(id) do update set title=excluded.title,publisher=excluded.publisher,isbn=excluded.isbn,edition=excluded.edition,document_type=excluded.document_type,source_url=excluded.source_url,is_official=excluded.is_official,notes=excluded.notes;
