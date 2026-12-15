-- Preserve answer-level evidence so learning progress can be measured by skill and curriculum unit.
alter table public.question_results
  add column if not exists attempt_id uuid,
  add column if not exists selected_answer text,
  add column if not exists correct_answer text,
  add column if not exists curriculum_unit_id text,
  add column if not exists difficulty text,
  add column if not exists cognitive_level text,
  add column if not exists assessment_indicator text;

create index if not exists idx_question_results_student_skill_recent
  on public.question_results(student_id, skill_id, created_at desc);
create index if not exists idx_question_results_attempt
  on public.question_results(attempt_id);

drop view if exists public.student_skill_mastery;
create view public.student_skill_mastery
with (security_invoker = true)
as
with ranked as (
  select r.*,
    row_number() over (
      partition by r.student_id, r.subject, r.skill_id
      order by r.created_at desc, r.id desc
    ) as recent_rank
  from public.question_results r
  where r.skill_id is not null
),
agg as (
  select parent_id, student_id, subject, skill_id,
    count(*) as total_responses,
    count(*) filter (where is_correct) as total_correct,
    count(distinct attempt_id) filter (where attempt_id is not null) as sessions_count,
    count(*) filter (where created_at >= now() - interval '14 days') as recent_responses_14d,
    max(created_at) as last_practiced_at
  from public.question_results
  where skill_id is not null
  group by parent_id, student_id, subject, skill_id
),
recent as (
  select parent_id, student_id, subject, skill_id,
    count(*) as recent_count,
    count(*) filter (where is_correct) as recent_correct
  from ranked
  where recent_rank <= 10
  group by parent_id, student_id, subject, skill_id
)
select a.parent_id, a.student_id, a.subject, a.skill_id,
  a.total_responses, a.total_correct,
  round(100.0 * a.total_correct / nullif(a.total_responses, 0), 1) as total_accuracy_pct,
  r.recent_count, r.recent_correct,
  round(100.0 * r.recent_correct / nullif(r.recent_count, 0), 1) as recent_accuracy_pct,
  a.sessions_count, a.recent_responses_14d, a.last_practiced_at,
  case
    when r.recent_count >= 8 and a.sessions_count >= 2 and r.recent_correct * 1.0 / r.recent_count >= 0.85
      then 'provisional_mastery'
    when r.recent_count >= 5 and r.recent_correct * 1.0 / r.recent_count >= 0.65
      then 'developing'
    when r.recent_count >= 5 then 'needs_support'
    else 'insufficient_evidence'
  end as mastery_status
from agg a
join recent r using (parent_id, student_id, subject, skill_id);
