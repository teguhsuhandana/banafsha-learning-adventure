create or replace function public.attach_parent_and_student()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
declare
  current_parent uuid;
  resolved_student uuid;
  clean_name text;
begin
  current_parent := auth.uid();
  if current_parent is null then
    raise exception 'Authentication required';
  end if;

  insert into public.parent_profiles (user_id)
  values (current_parent)
  on conflict (user_id) do nothing;

  -- New clients send the canonical child ID. Resolve and authorize that ID first;
  -- never let a display-name value select a different child profile.
  if new.student_id is not null then
    select s.id, s.full_name
      into resolved_student, clean_name
      from public.students s
     where s.id = new.student_id
       and s.parent_id = current_parent;

    if resolved_student is null then
      raise exception 'Student profile is not owned by the authenticated parent';
    end if;
  else
    -- Backward compatibility for older clients that still submit only a name.
    clean_name := nullif(trim(new.student_name), '');
    if clean_name is null then
      raise exception 'Student name is required';
    end if;

    insert into public.students (parent_id, full_name, grade_level)
    values (current_parent, clean_name, 2)
    on conflict (parent_id, lower(full_name))
    do update set full_name = excluded.full_name
    returning id into resolved_student;
  end if;

  new.parent_id := current_parent;
  new.student_id := resolved_student;
  new.student_name := clean_name;
  return new;
end;
$function$;

revoke execute on function public.attach_parent_and_student() from public, anon, authenticated;