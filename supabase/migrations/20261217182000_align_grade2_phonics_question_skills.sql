-- Correct phonics skill/unit alignment and release 11 reviewed items from quarantine.
-- Initial/final phoneme isolation belongs to Phonics 6; medial-vowel CVC substitution belongs to Phonics 5.
update public.skills
set name='Membaca dan memanipulasi kata CVC sederhana (cat, dog, pig)'
where skill_id='ENG-PHO-05';

update public.skills
set name='Mendengar dan mengidentifikasi bunyi awal dan akhir kata'
where skill_id='ENG-PHO-06';

update public.curriculum_unit_content
set unit_title='Phonics 5 · Kata CVC dan perubahan bunyi',
    content_summary='Membaca kata konsonan-vokal-konsonan seperti cat, dog dan pig, serta mengubah satu bunyi untuk membentuk kata CVC baru.',
    learning_objectives = learning_objectives || $j$["Mengubah bunyi vokal tengah pada kata CVC sederhana dan membaca kata hasil perubahan."]$j$::jsonb,
    key_concepts = key_concepts || $j$["Phoneme substitution: mengubah satu bunyi pada kata CVC tanpa mengubah bunyi lainnya."]$j$::jsonb,
    practice_types = practice_types || $j$["Mengubah bunyi tengah pada kata CVC","Membandingkan kata sebelum dan sesudah perubahan bunyi"]$j$::jsonb,
    worked_examples = worked_examples || $j$["Kata top: ganti bunyi tengah /o/ menjadi /a/ sehingga menjadi tap; bunyi awal /t/ dan akhir /p/ tetap."]$j$::jsonb,
    common_misconceptions = common_misconceptions || $j$["Mengubah lebih dari satu bunyi padahal tugas hanya meminta mengganti bunyi vokal tengah."]$j$::jsonb,
    home_activities = home_activities || $j$["Ucapkan kata cat, cot, cut dan dengarkan perubahan bunyi vokalnya bersama orang tua."]$j$::jsonb,
    mastery_evidence = mastery_evidence || $j$["Anak dapat mengubah satu bunyi tengah dan membaca kata CVC hasil perubahan dengan benar."]$j$::jsonb
where id='ENG-PHO-U05';

update public.curriculum_unit_content
set unit_title='Phonics 6 · Bunyi awal dan akhir kata',
    content_summary='Mengenali, membedakan dan menyebut bunyi awal serta bunyi akhir pada kata sederhana yang didengar.',
    learning_objectives = learning_objectives || $j$["Mengidentifikasi bunyi awal dan bunyi akhir pada kata CVC sederhana."]$j$::jsonb,
    key_concepts = key_concepts || $j$["Initial phoneme: bunyi pertama pada kata.","Final phoneme: bunyi terakhir pada kata."]$j$::jsonb,
    practice_types = practice_types || $j$["Menentukan bunyi awal kata","Menentukan bunyi akhir kata","Mencocokkan bunyi dengan huruf yang mewakilinya"]$j$::jsonb,
    worked_examples = worked_examples || $j$["Pada kata map, bunyi awal adalah /m/; pada kata hen, bunyi akhir adalah /n/."]$j$::jsonb,
    common_misconceptions = common_misconceptions || $j$["Menyebut nama huruf, bukan bunyi huruf.","Tertukar antara bunyi awal dan bunyi akhir kata."]$j$::jsonb,
    home_activities = home_activities || $j$["Pilih tiga benda di rumah; sebutkan bunyi pertama dan terakhir dari nama bahasa Inggrisnya."]$j$::jsonb,
    mastery_evidence = mastery_evidence || $j$["Anak dapat mengidentifikasi bunyi awal dan akhir pada kata CVC baru dalam dua sesi terpisah."]$j$::jsonb
where id='ENG-PHO-U06';

update public.questions
set skill_id='ENG-PHO-06',
    curriculum_unit_id='ENG-PHO-U06',
    curriculum_unit_link_type='mapped',
    assessment_indicator='Mengidentifikasi bunyi awal atau bunyi akhir pada kata CVC sederhana.',
    cognitive_level='Understand',
    quality_status='reviewed_pass'
where id in (
 'BNA-ENG-PHO4-200-006','BNA-ENG-PHO4-200-007','BNA-ENG-PHO4-200-011',
 'BNA-ENG-PHO4-200-019','BNA-ENG-PHO4-200-022','BNA-ENG-PHO4-200-023',
 'BNA-ENG-PHO3-200-023','BNA-ENG-PHO3-200-031'
)
and quality_status='legacy_mapped_pending_review'
and options_json @> jsonb_build_array(answer);

update public.questions
set skill_id='ENG-PHO-05',
    curriculum_unit_id='ENG-PHO-U05',
    curriculum_unit_link_type='mapped',
    assessment_indicator='Mengubah bunyi vokal tengah pada kata CVC dan membaca kata hasil perubahan.',
    cognitive_level='Apply',
    quality_status='reviewed_pass'
where id in (
 'BNA-ENG-PHO4-200-059','BNA-ENG-PHO4-200-062','BNA-ENG-PHO4-200-065'
)
and quality_status='legacy_mapped_pending_review'
and options_json @> jsonb_build_array(answer);
