-- Table grants are required in addition to RLS policies for PostgREST writes.
grant update on public.quiz_attempts to authenticated;
grant select, insert, update on public.question_attempt_responses to authenticated;

-- A result may be legacy/unscoped (attempt_id NULL), but when it references an
-- attempt the reference must point to the same student and parent.
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'question_results_attempt_id_fkey'
      and conrelid = 'public.question_results'::regclass
  ) then
    alter table public.question_results
      add constraint question_results_attempt_id_fkey
      foreign key (attempt_id) references public.quiz_attempts(id)
      on delete set null;
  end if;
end $$;

drop policy if exists "parent adds own question results"
  on public.question_results;
create policy "parent adds own question results"
  on public.question_results
  for insert
  to authenticated
  with check (
    parent_id = (select auth.uid())
    and exists (
      select 1 from public.students s
      where s.id = question_results.student_id
        and s.parent_id = (select auth.uid())
    )
    and (
      attempt_id is null
      or exists (
        select 1 from public.quiz_attempts a
        where a.id = question_results.attempt_id
          and a.parent_id = (select auth.uid())
          and a.student_id = question_results.student_id
      )
    )
  );

drop policy if exists "Parents can insert own student question responses"
  on public.question_attempt_responses;
create policy "Parents can insert own student question responses"
  on public.question_attempt_responses
  for insert
  to authenticated
  with check (
    parent_id = (select auth.uid())
    and exists (
      select 1 from public.students s
      where s.id = question_attempt_responses.student_id
        and s.parent_id = (select auth.uid())
    )
    and exists (
      select 1 from public.quiz_attempts a
      where a.id = question_attempt_responses.attempt_id
        and a.parent_id = (select auth.uid())
        and a.student_id = question_attempt_responses.student_id
    )
  );

drop policy if exists "Parents can read own student question responses"
  on public.question_attempt_responses;
create policy "Parents can read own student question responses"
  on public.question_attempt_responses
  for select
  to authenticated
  using (
    parent_id = (select auth.uid())
    and exists (
      select 1 from public.students s
      where s.id = question_attempt_responses.student_id
        and s.parent_id = (select auth.uid())
    )
  );

drop policy if exists "Parents can update own student question responses"
  on public.question_attempt_responses;
create policy "Parents can update own student question responses"
  on public.question_attempt_responses
  for update
  to authenticated
  using (
    parent_id = (select auth.uid())
    and exists (
      select 1 from public.students s
      where s.id = question_attempt_responses.student_id
        and s.parent_id = (select auth.uid())
    )
    and exists (
      select 1 from public.quiz_attempts a
      where a.id = question_attempt_responses.attempt_id
        and a.parent_id = (select auth.uid())
        and a.student_id = question_attempt_responses.student_id
    )
  )
  with check (
    parent_id = (select auth.uid())
    and exists (
      select 1 from public.students s
      where s.id = question_attempt_responses.student_id
        and s.parent_id = (select auth.uid())
    )
    and exists (
      select 1 from public.quiz_attempts a
      where a.id = question_attempt_responses.attempt_id
        and a.parent_id = (select auth.uid())
        and a.student_id = question_attempt_responses.student_id
    )
  );
