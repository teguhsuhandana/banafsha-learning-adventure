-- Question-bank coverage, indicators, and quality gate.
alter table public.questions
  add column if not exists cognitive_level text,
  add column if not exists assessment_indicator text,
  add column if not exists misconception_tag text,
  add column if not exists quality_status text not null default 'legacy_unreviewed',
  add column if not exists generated_batch_id text;

create table if not exists public.curriculum_question_bank_targets (
  unit_id text primary key references public.curriculum_unit_content(id) on delete cascade,
  target_questions integer not null default 100 check (target_questions >= 1),
  easy_target integer not null default 40,
  medium_target integer not null default 40,
  challenge_target integer not null default 20,
  required_indicators integer not null default 8,
  status text not null default 'planned',
  notes text not null default 'Target per chapter/unit. Questions require item-level review before approval.',
  updated_at timestamptz not null default now()
);

alter table public.curriculum_question_bank_targets enable row level security;
drop policy if exists "Authenticated users can read question bank targets" on public.curriculum_question_bank_targets;
create policy "Authenticated users can read question bank targets"
  on public.curriculum_question_bank_targets for select to authenticated using (true);

insert into public.curriculum_question_bank_targets
  (unit_id,target_questions,easy_target,medium_target,challenge_target,required_indicators,status)
select id,100,40,40,20,8,'planned'
from public.curriculum_unit_content
where grade_level=2
  and id not in ('PYP-G2-INQUIRY','CAM-ESL-S2-LIS','CAM-ESL-S2-SPK','CAM-ESL-S2-WRITE')
on conflict(unit_id) do update set
  target_questions=excluded.target_questions,
  easy_target=excluded.easy_target,
  medium_target=excluded.medium_target,
  challenge_target=excluded.challenge_target,
  required_indicators=excluded.required_indicators,
  updated_at=now();

drop view if exists public.curriculum_question_bank_progress;
create view public.curriculum_question_bank_progress
with (security_invoker = true)
as
select
  u.id as unit_id,
  u.subject,
  u.grade_level,
  u.unit_title,
  u.learning_track,
  t.target_questions,
  count(q.id) as current_questions,
  count(distinct lower(btrim(q.prompt))) as unique_questions,
  count(q.id) filter (where q.quality_status in ('approved','reviewed_pass')) as approved_questions,
  count(q.id) filter (where q.quality_status like 'needs_revision%') as flagged_questions,
  count(distinct q.assessment_indicator) filter (where q.assessment_indicator is not null) as indicator_count,
  count(q.id) filter (where q.difficulty='Mudah') as easy_count,
  count(q.id) filter (where q.difficulty='Sedang') as medium_count,
  count(q.id) filter (where q.difficulty in ('Sulit','Challenge')) as challenge_count,
  case
    when count(distinct lower(btrim(q.prompt))) >= t.target_questions
      and count(q.id) filter (where q.quality_status in ('approved','reviewed_pass')) >= t.target_questions
      and count(distinct q.assessment_indicator) >= t.required_indicators
    then 'ready'
    else 'in_progress'
  end as readiness
from public.curriculum_unit_content u
join public.curriculum_question_bank_targets t on t.unit_id=u.id
left join public.questions q on q.curriculum_unit_id=u.id
group by u.id,u.subject,u.grade_level,u.unit_title,u.learning_track,t.target_questions,t.required_indicators;
