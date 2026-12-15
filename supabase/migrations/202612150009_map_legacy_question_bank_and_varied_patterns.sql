-- Improve traceability for clear legacy questions and diversify repeated pattern prompts.
update public.questions
set curriculum_unit_id='MTH-Y2-L02', curriculum_unit_link_type='mapped',
    source_section='Pelajaran 2 · Penjumlahan dan pengurangan (pengayaan sampai 100; bukan target inti Fase A)'
where subject='Matematika' and skill_id in ('MTH-05','MTH-07') and curriculum_unit_id is null;

update public.questions
set curriculum_unit_id='MTH-Y2-L04', curriculum_unit_link_type='mapped',
    source_section='Pelajaran 4 · Pola berulang'
where subject='Matematika' and skill_id='MTH-08' and curriculum_unit_id is null;

update public.questions
set prompt = case
when id='AUTO-1797154167981-0' then 'Urutan buah berikut berulang: apel, pisang, apel, pisang, apel, pisang, apel. Buah apa yang muncul setelah apel?'
when id='AUTO-1797154167981-1' then 'Perhatikan pola warna merah dan kuning yang bergantian. Warna apa yang mengikuti merah?'
when id='AUTO-1797154167981-2' then 'Matahari dan bintang muncul secara bergantian. Simbol apa yang datang setelah bintang?'
when id='AUTO-1797154167981-3' then 'Awan dan matahari membentuk pola bergantian. Simbol apa yang mengikuti awan?'
when id='AUTO-1797154167981-4' then 'Pola pisang, anggur, apel diulang. Buah apa yang muncul setelah anggur?'
when id='AUTO-1797154167981-5' then 'Anggur dan pisang bergantian dalam pola. Buah apa yang muncul setelah anggur?'
when id='AUTO-1797154167981-6' then 'Lingkaran biru dan kuning muncul bergantian. Warna apa setelah biru?'
when id='AUTO-1797154167981-7' then 'Urutan apel, pisang, anggur berulang. Buah apa yang muncul setelah apel?'
when id='AUTO-1797154167981-8' then 'Bintang, awan, bulan membentuk satu pola berulang. Simbol apa yang mengikuti awan?'
when id='AUTO-1797154167981-9' then 'Bulan, bintang, matahari membentuk pola berulang. Simbol apa yang datang setelah bintang?'
when id='AUTO-1797154167981-10' then 'Bintang dan matahari muncul bergantian. Simbol apa yang mengikuti matahari?'
when id='AUTO-1797154167981-11' then 'Anjing dan kucing bergantian dalam pola. Hewan apa yang muncul setelah anjing?'
when id='AUTO-1797154167981-12' then 'Pola tiga warna biru, kuning, hijau diulang. Warna apa yang mengikuti biru?'
when id='AUTO-1797154167981-13' then 'Hijau, merah, kuning membentuk pola berulang. Warna apa yang muncul setelah hijau?'
when id='AUTO-1797154167981-14' then 'Lingkaran biru dan hijau bergantian. Warna apa yang muncul setelah hijau?'
when id='AUTO-1797154167981-15' then 'Anak ayam, kucing, dan anjing membentuk pola berulang. Hewan apa yang muncul setelah kucing?'
when id='AUTO-1797154167981-16' then 'Bintang dan awan bergantian. Simbol apa yang mengikuti awan?'
when id='AUTO-1797154167981-17' then 'Anjing dan anak ayam muncul bergantian. Hewan apa yang muncul setelah anak ayam?'
when id='AUTO-1797154167981-18' then 'Pisang, apel, stroberi membentuk pola berulang. Buah apa yang muncul setelah pisang?'
when id='AUTO-1797154167981-19' then 'Pola biru, merah, hijau diulang. Warna apa yang mengikuti merah?'
else prompt end
where id in ('AUTO-1797154167981-0','AUTO-1797154167981-1','AUTO-1797154167981-2','AUTO-1797154167981-3','AUTO-1797154167981-4','AUTO-1797154167981-5','AUTO-1797154167981-6','AUTO-1797154167981-7','AUTO-1797154167981-8','AUTO-1797154167981-9','AUTO-1797154167981-10','AUTO-1797154167981-11','AUTO-1797154167981-12','AUTO-1797154167981-13','AUTO-1797154167981-14','AUTO-1797154167981-15','AUTO-1797154167981-16','AUTO-1797154167981-17','AUTO-1797154167981-18','AUTO-1797154167981-19');

update public.skills
set domain='Pengayaan · operasi sampai 100 (bukan target inti Fase A)',
    name='Penjumlahan bersusun sampai 100 — pengayaan setelah prasyarat'
where skill_id='MTH-05';
update public.skills
set domain='Pengayaan · operasi sampai 100 (bukan target inti Fase A)',
    name='Pengurangan bersusun sampai 100 — pengayaan setelah prasyarat'
where skill_id='MTH-07';

-- For mapped questions without an uploaded file, record the curriculum unit title separately from file-source metadata.
update public.questions q
set source_section=u.unit_title
from public.curriculum_unit_content u
where q.curriculum_unit_id=u.id
  and q.source_material_id is null
  and (q.source_section is null or btrim(q.source_section)='');
