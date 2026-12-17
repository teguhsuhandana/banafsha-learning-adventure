-- Quality-gate refinement: only active reviewed-pass questions count toward readiness.
-- HOTS is challenge-level difficulty. All units remain in_progress pending content sign-off.

begin;

update public.curriculum_question_bank_targets
set status='in_progress'
where status<>'in_progress';

create or replace view public.curriculum_question_bank_progress as
select
  u.id as unit_id,
  u.subject,
  u.grade_level,
  u.unit_title,
  u.learning_track,
  t.target_questions,
  count(q.id) as current_questions,
  count(distinct lower(btrim(q.prompt))) filter (
    where q.quality_status = any (array['approved'::text, 'reviewed_pass'::text])
  ) as unique_questions,
  count(q.id) filter (
    where q.quality_status = any (array['approved'::text, 'reviewed_pass'::text])
  ) as approved_questions,
  count(q.id) filter (where q.quality_status ~~ 'needs_revision%'::text) as flagged_questions,
  count(distinct q.assessment_indicator) filter (
    where q.assessment_indicator is not null
      and q.quality_status = any (array['approved'::text, 'reviewed_pass'::text])
  ) as indicator_count,
  count(q.id) filter (
    where q.difficulty='Mudah'::text
      and q.quality_status = any (array['approved'::text, 'reviewed_pass'::text])
  ) as easy_count,
  count(q.id) filter (
    where q.difficulty='Sedang'::text
      and q.quality_status = any (array['approved'::text, 'reviewed_pass'::text])
  ) as medium_count,
  count(q.id) filter (
    where q.difficulty = any (array['Sulit'::text, 'Challenge'::text, 'HOTS'::text])
      and q.quality_status = any (array['approved'::text, 'reviewed_pass'::text])
  ) as challenge_count,
  case
    when t.status='ready'
      and count(distinct lower(btrim(q.prompt))) filter (
        where q.quality_status = any (array['approved'::text, 'reviewed_pass'::text])
      ) >= t.target_questions
      and count(q.id) filter (
        where q.quality_status = any (array['approved'::text, 'reviewed_pass'::text])
      ) >= t.target_questions
      and count(distinct q.assessment_indicator) filter (
        where q.assessment_indicator is not null
          and q.quality_status = any (array['approved'::text, 'reviewed_pass'::text])
      ) >= t.required_indicators
      and count(q.id) filter (
        where q.difficulty='Mudah'::text
          and q.quality_status = any (array['approved'::text, 'reviewed_pass'::text])
      ) >= t.easy_target
      and count(q.id) filter (
        where q.difficulty='Sedang'::text
          and q.quality_status = any (array['approved'::text, 'reviewed_pass'::text])
      ) >= t.medium_target
      and count(q.id) filter (
        where q.difficulty = any (array['Sulit'::text, 'Challenge'::text, 'HOTS'::text])
          and q.quality_status = any (array['approved'::text, 'reviewed_pass'::text])
      ) >= t.challenge_target
      and count(q.id) filter (where q.quality_status ~~ 'needs_revision%'::text)=0
    then 'ready'::text
    else 'in_progress'::text
  end as readiness
from public.curriculum_unit_content u
join public.curriculum_question_bank_targets t on t.unit_id = u.id
left join public.questions q on q.curriculum_unit_id = u.id
group by u.id,u.subject,u.grade_level,u.unit_title,u.learning_track,
  t.target_questions,t.required_indicators,t.easy_target,t.medium_target,t.challenge_target,t.status;

update public.curriculum_question_bank_targets t
set notes = format(
  'Audit 2026-12-17 | active reviewed_pass/approved: %s/%s target | active unique prompts: %s | all rows: %s | active indicators: %s/%s | active difficulty: easy %s/%s, medium %s/%s, challenge %s/%s | Content audit sign-off pending; numeric volume alone is not a quality pass.',
  p.approved_questions, t.target_questions, p.unique_questions, p.current_questions,
  p.indicator_count, t.required_indicators,
  p.easy_count, t.easy_target, p.medium_count, t.medium_target,
  p.challenge_count, t.challenge_target
)
from public.curriculum_question_bank_progress p
where p.unit_id=t.unit_id;

commit;
