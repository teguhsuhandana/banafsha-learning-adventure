-- Repair quiz attempt persistence without deleting historical learning data.
-- Keep the question reference nullable because AI-generated/legacy questions may
-- not exist in the curated questions table; question_prompt preserves the item.

alter table public.question_attempt_responses
  alter column question_id drop not null;

alter table public.question_attempt_responses
  add column if not exists question_prompt text;

create index if not exists question_results_attempt_id_idx
  on public.question_results (attempt_id);

create index if not exists question_attempt_responses_attempt_order_idx
  on public.question_attempt_responses (attempt_id, response_order);

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'quiz_attempts'
      and policyname = 'parent updates own quiz attempts'
  ) then
    create policy "parent updates own quiz attempts"
      on public.quiz_attempts
      for update
      to authenticated
      using (
        parent_id = (select auth.uid())
        and exists (
          select 1 from public.students s
          where s.id = quiz_attempts.student_id
            and s.parent_id = (select auth.uid())
        )
      )
      with check (
        parent_id = (select auth.uid())
        and exists (
          select 1 from public.students s
          where s.id = quiz_attempts.student_id
            and s.parent_id = (select auth.uid())
        )
      );
  end if;
end $$;

-- Recover only historical result groups that match a session's exact question
-- count and correct-answer count. For the one over-counted session, use the
-- generated-question batch key to link its exact 10-question batch and leave
-- the unrelated extra result unlinked rather than guessing.
with attempt_windows as (
  select
    a.id,
    a.student_id,
    a.subject,
    a.total_questions,
    a.correct_count,
    a.created_at,
    lag(a.created_at) over (
      partition by a.student_id, a.subject
      order by a.created_at, a.id
    ) as previous_attempt_at
  from public.quiz_attempts a
),
candidate_results as (
  select
    a.id as attempt_id,
    a.total_questions,
    a.correct_count,
    r.id as result_id,
    r.is_correct,
    r.question_id,
    case
      when r.question_id ~ '^(AUTO|AI)-[0-9]+' then
        regexp_replace(r.question_id, '^((AUTO|AI)-[0-9]+).*$','\1')
      else null
    end as batch_key
  from attempt_windows a
  join public.question_results r
    on r.student_id = a.student_id
   and r.subject = a.subject
   and r.attempt_id is null
   and r.created_at <= a.created_at
   and (a.previous_attempt_at is null or r.created_at > a.previous_attempt_at)
),
exact_whole_sessions as (
  select attempt_id
  from candidate_results
  group by attempt_id, total_questions, correct_count
  having count(*) = total_questions
     and count(*) filter (where is_correct) = correct_count
),
exact_generated_batches as (
  select attempt_id, batch_key
  from candidate_results c
  where batch_key is not null
    and not exists (
      select 1 from exact_whole_sessions e where e.attempt_id = c.attempt_id
    )
  group by attempt_id, batch_key, total_questions, correct_count
  having count(*) = total_questions
     and count(*) filter (where is_correct) = correct_count
),
safe_links as (
  select c.attempt_id, c.result_id
  from candidate_results c
  join exact_whole_sessions e using (attempt_id)
  union
  select c.attempt_id, c.result_id
  from candidate_results c
  join exact_generated_batches b
    on b.attempt_id = c.attempt_id
   and b.batch_key = c.batch_key
)
update public.question_results r
set attempt_id = s.attempt_id
from safe_links s
where r.id = s.result_id
  and r.attempt_id is null;
