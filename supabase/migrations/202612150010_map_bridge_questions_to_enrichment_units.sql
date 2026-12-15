-- Map remaining broad bridge/enrichment questions only to matching curriculum units.
-- Custom learner-authored topic questions remain intentionally unassigned.
update public.questions
set curriculum_unit_id='SGM2-03', curriculum_unit_link_type='mapped',
    source_section='Singapore Math P2 · perkalian/pembagian awal (pengayaan/bridge kelas 3)'
where subject='Matematika' and skill_id='MTH-I03' and curriculum_unit_id is null;

update public.questions
set curriculum_unit_id = case
  when prompt ilike '%pizza%' or prompt ilike '%fraction%' or prompt ilike '%pecahan%' or prompt ilike '%pita%' or prompt ilike '%loyang%' then 'MTH-Y2-L03'
  when prompt ilike '%walks 2 steps%' or prompt ilike '%berputar%' or prompt ilike '%menghadap%' then 'MTH-Y2-L06'
  when prompt ilike '%number pattern%' or prompt ilike '%deretan bentuk%' then 'MTH-Y2-L04'
  when prompt ilike '%graph%' or prompt ilike '%grafik%' then 'MTH-Y2-L09'
  when prompt ilike '%divided%' or prompt ilike '%dibagi rata%' or prompt ilike '%dibagikan%' then 'SGM2-03'
  else 'MTH-Y2-L05'
end,
curriculum_unit_link_type='mapped',
source_section='Pengayaan lintas topik · bridge kelas 3; pemetaan berdasarkan isi soal, bukan sumber buku langsung'
where subject='Matematika' and skill_id='MTH-I05' and curriculum_unit_id is null;

update public.questions
set curriculum_unit_id='CAM-ESL-S2-USE', curriculum_unit_link_type='mapped',
    source_section='Cambridge ESL · use of English/vocabulary (pengayaan Pre-A1 menuju A1; bridge kelas 3)'
where subject='English' and skill_id='ENG-I01' and curriculum_unit_id is null;

update public.questions
set curriculum_unit_id='CAM-ESL-S2-SPK', curriculum_unit_link_type='mapped',
    source_section='Cambridge ESL · speaking/functional communication (pengayaan Pre-A1 menuju A1; bridge kelas 3)'
where subject='English' and skill_id='ENG-I02' and curriculum_unit_id is null;

update public.questions
set curriculum_unit_id='CAM-ESL-S2-READ', curriculum_unit_link_type='mapped',
    source_section='Cambridge ESL · phonics/reading foundation (pengayaan Pre-A1 menuju A1; bridge kelas 3)'
where subject='English' and skill_id='ENG-I03' and curriculum_unit_id is null;

-- Refresh the audit trail: unit mapping is not the same as a source-file citation.
update public.questions q
set source_section = coalesce(nullif(btrim(q.source_section),''),u.unit_title)
from public.curriculum_unit_content u
where q.curriculum_unit_id=u.id and q.source_material_id is null;
