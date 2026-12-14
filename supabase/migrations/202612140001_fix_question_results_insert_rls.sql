-- Repair question_results INSERT RLS without weakening family isolation.
-- The BEFORE INSERT trigger remains responsible for assigning the authenticated parent and owned student.
create or replace function public.attach_parent_and_student()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_parent uuid;
  resolved_student uuid;
  clean_name text;
begin
  current_parent := auth.uid();
  if current_parent is null then raise exception 'Authentication required'; end if;
  clean_name := nullif(trim(new.student_name), '');
  if clean_name is null then raise exception 'Student name is required'; end if;
  insert into public.parent_profiles (user_id) values (current_parent) on conflict (user_id) do nothing;
  insert into public.students (parent_id, full_name, grade_level)
  values (current_parent, clean_name, 2)
  on conflict (parent_id, lower(full_name)) do update set full_name = excluded.full_name
  returning id into resolved_student;
  new.parent_id := current_parent;
  new.student_id := resolved_student;
  new.student_name := clean_name;
  return new;
end;
$$;
drop trigger if exists attach_parent_student_question_results on public.question_results;
create trigger attach_parent_student_question_results
before insert on public.question_results
for each row execute procedure public.attach_parent_and_student();
drop policy if exists "parent adds own question results" on public.question_results;
create policy "parent adds own question results" on public.question_results
for insert to authenticated
with check (parent_id = (select auth.uid()));
grant select, insert on public.question_results to authenticated;