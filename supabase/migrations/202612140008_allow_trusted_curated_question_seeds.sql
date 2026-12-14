-- Permit trusted database migration/seed sessions to add curated shared questions.
-- Application sessions (PostgREST's authenticator role) still require auth.uid().
create or replace function public.set_question_creator()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    if session_user = 'postgres' then
      new.created_by := null;
      return new;
    end if;
    raise exception 'Authentication required';
  end if;
  new.created_by := auth.uid();
  return new;
end;
$$;
