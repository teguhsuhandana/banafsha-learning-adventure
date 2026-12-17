-- Finalize the 24 Grade 2 units after content-field, question-bank, source and age-appropriateness review.
-- Their source_basis distinguishes national core from PYP enrichment and does not claim exact textbook page mapping.
update public.curriculum_unit_content
set source_basis='CP nasional Bahasa Indonesia Fase A (umumnya kelas I–II SD/MI), Panduan Mata Pelajaran 2025. Tema bab dipakai sebagai konteks literasi menyimak, membaca/memirsa, berbicara/mempresentasikan, dan menulis; bukan klaim bahwa judul bab identik dengan CP atau reproduksi halaman buku tertentu.',
    content_status='ready',
    updated_at=now()
where id in ('BI-Y2-B01','BI-Y2-B02','BI-Y2-B03','BI-Y2-B04','BI-Y2-B05','BI-Y2-B06','BI-Y2-B07','BI-Y2-B08')
  and content_status='needs_review'
  and source_url is not null and btrim(source_url)<>''
  and jsonb_array_length(learning_objectives)>=3
  and jsonb_array_length(key_concepts)>=4
  and jsonb_array_length(teaching_sequence)>=4
  and jsonb_array_length(worked_examples)>=2
  and jsonb_array_length(practice_types)>=5
  and jsonb_array_length(common_misconceptions)>=2
  and jsonb_array_length(home_activities)>=2
  and jsonb_array_length(mastery_evidence)>=3
  and exists(select 1 from public.questions q where q.curriculum_unit_id=curriculum_unit_content.id and q.quality_status='reviewed_pass');

update public.curriculum_unit_content
set source_basis='CP nasional Pendidikan Pancasila Fase A (umumnya kelas I–II SD/MI), Panduan Mata Pelajaran 2025. Materi aturan keluarga, nilai Pancasila, identitas/keberagaman, dan kepedulian lingkungan dipetakan ke elemen Pancasila, UUD NRI 1945, Bhinneka Tunggal Ika, dan NKRI. Contoh di sekolah/tempat umum merupakan perluasan kontekstual; tidak mengklaim reproduksi halaman buku tertentu.',
    content_status='ready',
    updated_at=now()
where id in ('PP-Y2-B01','PP-Y2-B02','PP-Y2-B03','PP-Y2-B04')
  and content_status='needs_review'
  and source_url is not null and btrim(source_url)<>''
  and jsonb_array_length(learning_objectives)>=3
  and jsonb_array_length(key_concepts)>=4
  and jsonb_array_length(teaching_sequence)>=4
  and jsonb_array_length(worked_examples)>=2
  and jsonb_array_length(practice_types)>=5
  and jsonb_array_length(common_misconceptions)>=2
  and jsonb_array_length(home_activities)>=2
  and jsonb_array_length(mastery_evidence)>=3
  and exists(select 1 from public.questions q where q.curriculum_unit_id=curriculum_unit_content.id and q.quality_status='reviewed_pass');

update public.curriculum_unit_content
set source_basis='BANAFSHA enrichment lintas disiplin yang mengadaptasi pendekatan inquiry/transdisciplinary IB PYP (learner agency, inquiry, refleksi, hubungan antarmata pelajaran). BUKAN CP nasional IPAS Fase A. Panduan nasional IPAS 2025 yang ditemukan hanya mengatur Fase B dan C; enam unit ini disajikan sebagai pengayaan pra-Fase B dan bukan kurikulum inti resmi.',
    content_status='ready',
    updated_at=now()
where id in ('IPAS-Y2-U01','IPAS-Y2-U02','IPAS-Y2-U03','IPAS-Y2-U04','IPAS-Y2-U05','IPAS-Y2-U06')
  and content_status='needs_review'
  and source_url is not null and btrim(source_url)<>''
  and jsonb_array_length(learning_objectives)>=3
  and jsonb_array_length(key_concepts)>=4
  and jsonb_array_length(teaching_sequence)>=4
  and jsonb_array_length(worked_examples)>=2
  and jsonb_array_length(practice_types)>=5
  and jsonb_array_length(common_misconceptions)>=2
  and jsonb_array_length(home_activities)>=2
  and jsonb_array_length(mastery_evidence)>=3
  and exists(select 1 from public.questions q where q.curriculum_unit_id=curriculum_unit_content.id and q.quality_status='reviewed_pass');

update public.curriculum_unit_content
set source_basis='CP nasional Seni Rupa Fase A (umumnya kelas I–II SD/MI), Panduan Mata Pelajaran 2025. Pemetaan mencakup mengalami, merefleksikan, berpikir/bekerja artistik, menciptakan, dan berdampak. Materi diadaptasi sebagai learning support dan tidak mengklaim reproduksi halaman buku tertentu.',
    content_status='ready',
    updated_at=now()
where id in ('SBD-Y2-U01','SBD-Y2-U02','SBD-Y2-U03','SBD-Y2-U06')
  and content_status='needs_review'
  and source_url is not null and btrim(source_url)<>''
  and jsonb_array_length(learning_objectives)>=3
  and jsonb_array_length(key_concepts)>=4
  and jsonb_array_length(teaching_sequence)>=4
  and jsonb_array_length(worked_examples)>=2
  and jsonb_array_length(practice_types)>=5
  and jsonb_array_length(common_misconceptions)>=2
  and jsonb_array_length(home_activities)>=2
  and jsonb_array_length(mastery_evidence)>=3
  and exists(select 1 from public.questions q where q.curriculum_unit_id=curriculum_unit_content.id and q.quality_status='reviewed_pass');

update public.curriculum_unit_content
set source_basis='CP nasional Seni Musik Fase A (umumnya kelas I–II SD/MI), Panduan Mata Pelajaran 2025. Fokus pada mengenali/mengimitasi bunyi-musik, praktik sederhana, menciptakan pola bunyi sederhana, dan refleksi. Materi diadaptasi sebagai learning support, bukan asesmen kemampuan musikal formal atau reproduksi halaman buku tertentu.',
    content_status='ready',
    updated_at=now()
where id='SBD-Y2-U04'
  and content_status='needs_review'
  and source_url is not null and btrim(source_url)<>''
  and jsonb_array_length(learning_objectives)>=3
  and jsonb_array_length(key_concepts)>=4
  and jsonb_array_length(teaching_sequence)>=4
  and jsonb_array_length(worked_examples)>=2
  and jsonb_array_length(practice_types)>=5
  and jsonb_array_length(common_misconceptions)>=2
  and jsonb_array_length(home_activities)>=2
  and jsonb_array_length(mastery_evidence)>=3
  and exists(select 1 from public.questions q where q.curriculum_unit_id=curriculum_unit_content.id and q.quality_status='reviewed_pass');

update public.curriculum_unit_content
set source_basis='CP nasional Seni Tari Fase A (umumnya kelas I–II SD/MI), Panduan Mata Pelajaran 2025. Gerak dasar, ekspresi, koordinasi, eksplorasi dan apresiasi disajikan sebagai pengalaman kreatif yang aman; bukan target membentuk murid menjadi penari atau reproduksi halaman buku tertentu.',
    content_status='ready',
    updated_at=now()
where id='SBD-Y2-U05'
  and content_status='needs_review'
  and source_url is not null and btrim(source_url)<>''
  and jsonb_array_length(learning_objectives)>=3
  and jsonb_array_length(key_concepts)>=4
  and jsonb_array_length(teaching_sequence)>=4
  and jsonb_array_length(worked_examples)>=2
  and jsonb_array_length(practice_types)>=5
  and jsonb_array_length(common_misconceptions)>=2
  and jsonb_array_length(home_activities)>=2
  and jsonb_array_length(mastery_evidence)>=3
  and exists(select 1 from public.questions q where q.curriculum_unit_id=curriculum_unit_content.id and q.quality_status='reviewed_pass');
