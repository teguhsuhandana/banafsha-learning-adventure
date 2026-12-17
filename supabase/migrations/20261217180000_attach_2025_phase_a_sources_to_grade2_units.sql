-- Attach current 2025 national Phase A references to the 24 units awaiting pedagogical sign-off.
-- Keep all units in needs_review: this adds source provenance, not a readiness promotion.
update public.curriculum_unit_content
set source_url='https://kurikulum.kemendikdasmen.go.id/file/panduan/dokumen/4.%20Panduan%20Mata%20Pelajaran%20Bahasa%20Indonesia_16_09_2025_Revisi%203.pdf',
    source_basis='CP nasional Bahasa Indonesia Fase A (umumnya kelas I–II SD/MI), Panduan Mata Pelajaran 2025. Tema bab digunakan sebagai konteks literasi menyimak, membaca/memirsa, berbicara/mempresentasikan, dan menulis; bukan klaim bahwa judul bab identik dengan CP. Pemetaan halaman edisi buku Yudhistira tetap perlu verifikasi fisik.'
where id in ('BI-Y2-B01','BI-Y2-B02','BI-Y2-B03','BI-Y2-B04','BI-Y2-B05','BI-Y2-B06','BI-Y2-B07','BI-Y2-B08')
  and content_status='needs_review';

update public.curriculum_unit_content
set source_url='https://repositori.kemendikdasmen.go.id/33626/1/2.%20Final%20Panduan%20Mata%20Pelajaran%20Pendidikan%20Pancasila_12_09_2025_Revisi%203.pdf',
    source_basis='CP nasional Pendidikan Pancasila Fase A (umumnya kelas I–II SD/MI), Panduan Mata Pelajaran 2025. Materi aturan keluarga, nilai Pancasila, identitas/keberagaman, dan kepedulian lingkungan dipetakan ke elemen Pancasila, UUD NRI 1945, Bhinneka Tunggal Ika, dan NKRI. Contoh di sekolah/tempat umum merupakan perluasan kontekstual; verifikasi halaman buku Yudhistira tetap diperlukan.'
where id in ('PP-Y2-B01','PP-Y2-B02','PP-Y2-B03','PP-Y2-B04')
  and content_status='needs_review';

update public.curriculum_unit_content
set source_url='https://www.ibo.org/programmes/primary-years-programme/curriculum/',
    source_basis='BANAFSHA enrichment lintas disiplin yang mengadaptasi pendekatan inquiry/transdisciplinary IB PYP (learner agency, inquiry, refleksi, hubungan antarmata pelajaran). BUKAN CP nasional IPAS Fase A. Panduan nasional IPAS 2025 yang ditemukan hanya mengatur Fase B dan C; enam unit ini dipertahankan sebagai pengayaan pra-Fase B, bukan kurikulum inti resmi.'
where id in ('IPAS-Y2-U01','IPAS-Y2-U02','IPAS-Y2-U03','IPAS-Y2-U04','IPAS-Y2-U05','IPAS-Y2-U06')
  and content_status='needs_review';

update public.curriculum_unit_content
set source_url='https://kurikulum.kemendikdasmen.go.id/file/panduan/dokumen/18.%20Panduan%20Mata%20Pelajaran%20Seni%20Rupa.pdf',
    source_basis='CP nasional Seni Rupa Fase A (umumnya kelas I–II SD/MI), Panduan Mata Pelajaran 2025. Pemetaan mencakup mengalami, merefleksikan, berpikir/bekerja artistik, menciptakan, dan berdampak. Materi diadaptasi sebagai learning support; halaman buku ajar tertentu belum diverifikasi.'
where id in ('SBD-Y2-U01','SBD-Y2-U02','SBD-Y2-U03','SBD-Y2-U06')
  and content_status='needs_review';

update public.curriculum_unit_content
set source_url='https://kurikulum.kemendikdasmen.go.id/file/panduan/dokumen/19.%20Final%20Panduan%20Mata%20Pelajaran%20Seni%20Musik_13_09_2025_Revisi%203.pdf',
    source_basis='CP nasional Seni Musik Fase A (umumnya kelas I–II SD/MI), Panduan Mata Pelajaran 2025. Fokus pada mengenali/mengimitasi bunyi-musik, praktik sederhana, menciptakan pola bunyi sederhana, dan refleksi. Materi diadaptasi sebagai learning support; bukan asesmen kemampuan musikal formal.'
where id='SBD-Y2-U04' and content_status='needs_review';

update public.curriculum_unit_content
set source_url='https://repositori.kemendikdasmen.go.id/33632/1/21.%20Final%20Panduan%20Mata%20Pelajaran%20Seni%20Tari_12_09_2025_Revisi%203.pdf',
    source_basis='CP nasional Seni Tari Fase A (umumnya kelas I–II SD/MI), Panduan Mata Pelajaran 2025. Gerak dasar, ekspresi, koordinasi, eksplorasi dan apresiasi disajikan sebagai pengalaman kreatif yang aman; bukan target membentuk murid menjadi penari.'
where id='SBD-Y2-U05' and content_status='needs_review';
