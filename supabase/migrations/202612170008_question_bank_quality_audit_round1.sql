-- Round 1 deterministic repairs from the 2026-12-17 question-bank audit.
-- This migration does not claim semantic approval for any question.

begin;

update public.questions q
set curriculum_unit_id = case q.skill_id
  when 'ENG-PHO-03' then 'ENG-PHO-U03'
  when 'ENG-PHO-04' then 'ENG-PHO-U04'
  when 'ENG-PHO-05' then 'ENG-PHO-U05'
  when 'ENG-PHO-06' then 'ENG-PHO-U06'
end,
curriculum_unit_link_type = 'mapped'
where q.quality_status = 'reviewed_pass'
  and q.curriculum_unit_id in ('ENG-PHO-U02','ENG-PHO-U03','ENG-PHO-U06')
  and q.skill_id in ('ENG-PHO-03','ENG-PHO-04','ENG-PHO-05','ENG-PHO-06')
  and q.curriculum_unit_id <> case q.skill_id
    when 'ENG-PHO-03' then 'ENG-PHO-U03'
    when 'ENG-PHO-04' then 'ENG-PHO-U04'
    when 'ENG-PHO-05' then 'ENG-PHO-U05'
    when 'ENG-PHO-06' then 'ENG-PHO-U06'
  end;

update public.questions
set skill_id = 'ENG-S2-U06-02',
    assessment_indicator = 'Menggunakan my, your, his, dan her untuk menunjukkan kepemilikan anggota keluarga.'
where subject='English' and curriculum_unit_id='ENG-Y2-U06'
  and skill_id='ENG-S2-U07-02' and quality_status='reviewed_pass';

update public.questions
set skill_id = 'ENG-S2-U08-02',
    assessment_indicator = 'Menggunakan is/are dan kata sifat untuk mendeskripsikan hewan.'
where subject='English' and curriculum_unit_id='ENG-Y2-U08'
  and skill_id='ENG-S2-U07-02' and quality_status='reviewed_pass';

update public.questions
set skill_id = 'ENG-S2-U09-02',
    assessment_indicator = 'Menggunakan has/have untuk menyebut bagian tubuh hewan.'
where subject='English' and curriculum_unit_id='ENG-Y2-U09'
  and skill_id='ENG-S2-U07-02' and quality_status='reviewed_pass';

update public.questions
set skill_id = 'ENG-CAM-S2-USE',
    assessment_indicator = 'Menggunakan bentuk jamak kata benda dalam konteks sederhana.'
where subject='English' and curriculum_unit_id='CAM-ESL-S2-USE'
  and skill_id='ENG-S1-U03-02' and quality_status='reviewed_pass';

update public.questions
set curriculum_unit_id='CAM-ESL-S2-USE',
    curriculum_unit_link_type='mapped',
    skill_id='ENG-CAM-S2-USE',
    assessment_indicator='Menggunakan has untuk menyatakan kepemilikan sederhana.'
where id='QA14-ENG-087' and subject='English';

update public.questions set prompt = 'Read the word "pencil". What is its first letter?'
where id='AI-1797208244252-1-uelf';

update public.questions set prompt = 'Which word has the short "a" sound as in "apple"? (Pilih kata yang memiliki bunyi "a" pendek seperti pada kata "apple".)'
where id='AI-1797209697469-2-n5l2w';

update public.questions set prompt = 'Read the question and choose the best answer: Where are you from? (Baca pertanyaan dan pilih jawaban yang paling tepat: Dari mana asalmu?)'
where id='AI-1797232761645-2-ss42';

update public.questions set prompt = 'Which word starts with the same /k/ sound as "kite"?'
where id='BATCH-ENG-PHO6-20261217-003';

update public.questions set prompt = 'Read the clue: The pencil is in the pencil case. Which word tells where the pencil is?'
where id='B2E-ENG-Y2-U05-010';

update public.questions set prompt = 'Read the clue: The book is on the desk. Which word tells where the book is?'
where id='B2E-ENG-Y2-U05-020';

update public.questions set prompt = 'Read the clue: The bag is under the chair. Which word tells where the bag is?'
where id='B2E-ENG-Y2-U05-030';

update public.questions set prompt = 'Read the clue: The chair is next to the desk. Which phrase tells where the chair is?'
where id='B2E-ENG-Y2-U05-040';

update public.questions set prompt = 'Read the clue: The bag is behind the door. Which word tells where the bag is?'
where id='B2E-ENG-Y2-U05-050';

update public.questions set prompt = 'Read the clue: The desk is in front of the board. Which phrase tells where the desk is?'
where id='B2E-ENG-Y2-U05-060';

update public.questions set prompt = 'Read the clue: The pencil is in the pencil case. Which word tells where the pencil is?'
where id='B2E-ENG-Y2-U05-070';

update public.questions set prompt = 'Read the clue: The book is on the desk. Which word tells where the book is?'
where id='B2E-ENG-Y2-U05-080';

update public.questions set prompt = 'Read the clue: The bag is under the chair. Which word tells where the bag is?'
where id='B2E-ENG-Y2-U05-090';

update public.questions set prompt = 'Read the clue: The chair is next to the desk. Which phrase tells where the chair is?'
where id='B2E-ENG-Y2-U05-100';

update public.questions set prompt = 'Read the month sequence and choose the next month: January, February, March, April, ____.'
where id='AI-1797208285757-18-gish';

update public.questions
set curriculum_unit_id='SGM2-02',
    curriculum_unit_link_type='mapped'
where curriculum_unit_id is null
  and subject='Matematika'
  and skill_id='MTH-07'
  and quality_status='legacy_mapped_pending_review';

update public.curriculum_question_bank_targets
set status='in_progress',
    notes='Audit 2026-12-17: unit mapping repaired; content audit and replacement-bank work are still in progress.'
where unit_id in ('ENG-PHO-U02','ENG-PHO-U03','CAM-ESL-S2-SPK');

insert into public.curriculum_question_bank_targets
(unit_id,target_questions,easy_target,medium_target,challenge_target,required_indicators,status,notes,updated_at)
values
('CAM-ESL-S2-LIS',40,16,16,8,4,'in_progress','Audit 2026-12-17: only 3 existing items; authentic listening requires audio input and response tasks, not text-only MCQ.',now()),
('CAM-ESL-S2-WRITE',40,16,16,8,4,'in_progress','Audit 2026-12-17: only 5 existing items; build supported word/phrase/sentence production tasks before ready.',now())
on conflict (unit_id) do update
set status='in_progress',
    notes=excluded.notes,
    updated_at=now();

commit;
