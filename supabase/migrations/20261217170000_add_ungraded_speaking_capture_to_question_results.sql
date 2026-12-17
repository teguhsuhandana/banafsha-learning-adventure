-- Persist voluntary, ungraded spoken-practice transcripts on the learner's question result.
alter table public.question_results
  add column if not exists speaking_transcript text,
  add column if not exists speaking_feedback text,
  add column if not exists speaking_status text not null default 'not_started',
  add column if not exists speaking_captured_at timestamptz;

alter table public.question_results
  drop constraint if exists question_results_speaking_status_check;
alter table public.question_results
  add constraint question_results_speaking_status_check
  check (speaking_status in ('not_started','captured','skipped'));

drop policy if exists "parent updates own question results" on public.question_results;
create policy "parent updates own question results"
on public.question_results
for update
to authenticated
using (parent_id = auth.uid())
with check (
  parent_id = auth.uid()
  and exists (
    select 1 from public.students s
    where s.id = question_results.student_id
      and s.parent_id = auth.uid()
  )
  and (
    attempt_id is null
    or exists (
      select 1 from public.quiz_attempts a
      where a.id = question_results.attempt_id
        and a.parent_id = auth.uid()
        and a.student_id = question_results.student_id
    )
  )
);
