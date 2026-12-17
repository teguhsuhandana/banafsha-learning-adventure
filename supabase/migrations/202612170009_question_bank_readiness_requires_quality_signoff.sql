-- Require explicit content-audit sign-off before a question-bank unit is shown as ready.
-- Quantity and difficulty quotas are necessary, but not sufficient.

begin;

update public.questions
set skill_id='MTH-FRA-01',
    assessment_indicator='Mengidentifikasi pecahan setengah dan seperempat dari bagian yang sama besar.'
where id='BNA-MTH-I05-02';

update public.questions
set skill_id='MTH-GEO-01',
    assessment_indicator='Mengidentifikasi bangun datar berdasarkan sisi dan sudutnya.'
where id='BNA-MTH-I05-01';

update public.questions
set skill_id='MTH-DAT-01',
    assessment_indicator='Membaca dan membandingkan data sederhana untuk menentukan nilai terbanyak.'
where id='BNA-MTH-I05-03';

update public.questions
set skill_id='MTH-SG-P2-01',
    assessment_indicator='Melanjutkan pola bilangan pada jalur pengayaan sampai 1.000.'
where id='BNA-MTH-I05-04';

update public.questions
set skill_id='MTH-SG-P2-03',
    assessment_indicator='Menentukan jumlah benda dalam kelompok yang sama menggunakan perkalian awal.'
where id='BNA-MTH-I05-05';

update public.questions
set assessment_indicator='Menerapkan pengurangan dua digit dengan teknik meminjam pada soal hitung atau cerita; tetap menunggu tinjauan sebelum dipakai.'
where curriculum_unit_id='SGM2-02'
  and skill_id='MTH-07'
  and quality_status='legacy_mapped_pending_review';

update public.curriculum_question_bank_targets
set status='in_progress'
where status <> 'in_progress';

update public.curriculum_question_bank_targets t
set notes = format(
  'Audit 2026-12-17 | reviewed_pass/approved: %s/%s target | unique prompts: %s | total rows: %s | indicators: %s/%s | difficulty: easy %s/%s, medium %s/%s, challenge %s/%s | Content audit sign-off pending; numeric volume alone is not a quality pass.',
  p.approved_questions, t.target_questions, p.unique_questions, p.current_questions,
  p.indicator_count, t.required_indicators,
  p.easy_count, t.easy_target, p.medium_count, t.medium_target,
  p.challenge_count, t.challenge_target
)
from public.curriculum_question_bank_progress p
where p.unit_id=t.unit_id;

create or replace view public.curriculum_question_bank_progress as
select
  u.id as unit_id,
  u.subject,
  u.grade_level,
  u.unit_title,
  u.learning_track,
  t.target_questions,
  count(q.id) as current_questions,
  count(distinct lower(btrim(q.prompt))) as unique_questions,
  count(q.id) filter (where q.quality_status = any (array['approved'::text, 'reviewed_pass'::text])) as approved_questions,
  count(q.id) filter (where q.quality_status ~~ 'needs_revision%'::text) as flagged_questions,
  count(distinct q.assessment_indicator) filter (where q.assessment_indicator is not null) as indicator_count,
  count(q.id) filter (where q.difficulty = 'Mudah'::text) as easy_count,
  count(q.id) filter (where q.difficulty = 'Sedang'::text) as medium_count,
  count(q.id) filter (where q.difficulty = any (array['Sulit'::text, 'Challenge'::text])) as challenge_count,
  case
    when t.status='ready'
      and count(distinct lower(btrim(q.prompt))) >= t.target_questions
      and count(q.id) filter (where q.quality_status = any (array['approved'::text, 'reviewed_pass'::text])) >= t.target_questions
      and count(distinct q.assessment_indicator) filter (where q.assessment_indicator is not null) >= t.required_indicators
      and count(q.id) filter (where q.difficulty='Mudah'::text) >= t.easy_target
      and count(q.id) filter (where q.difficulty='Sedang'::text) >= t.medium_target
      and count(q.id) filter (where q.difficulty = any (array['Sulit'::text, 'Challenge'::text])) >= t.challenge_target
      and count(q.id) filter (where q.quality_status ~~ 'needs_revision%'::text)=0
    then 'ready'::text
    else 'in_progress'::text
  end as readiness
from public.curriculum_unit_content u
join public.curriculum_question_bank_targets t on t.unit_id = u.id
left join public.questions q on q.curriculum_unit_id = u.id
group by u.id,u.subject,u.grade_level,u.unit_title,u.learning_track,
  t.target_questions,t.required_indicators,t.easy_target,t.medium_target,t.challenge_target,t.status;

commit;
