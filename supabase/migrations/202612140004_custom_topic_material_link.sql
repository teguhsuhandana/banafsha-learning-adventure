-- Allow parent-owned custom topics to be linked to uploaded learning materials.
-- Shared curriculum IDs remain accepted; custom IDs must belong to the authenticated parent.
alter table public.material_sources
  drop constraint if exists material_sources_skill_id_fkey;

create or replace function public.validate_material_source_skill()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.owner_id is distinct from auth.uid() then
    raise exception 'Learning material owner must match the authenticated parent';
  end if;

  if new.skill_id is not null
     and not exists (
       select 1 from public.skills s where s.skill_id = new.skill_id
     )
     and not exists (
       select 1 from public.custom_learning_topics c
       where c.id = new.skill_id and c.owner_id = auth.uid()
     ) then
    raise exception 'Topic is not part of the shared catalogue or this parent account';
  end if;

  return new;
end;
$$;

drop trigger if exists validate_material_source_skill_before_write on public.material_sources;
create trigger validate_material_source_skill_before_write
before insert or update of owner_id, skill_id on public.material_sources
for each row execute procedure public.validate_material_source_skill();

revoke all on function public.validate_material_source_skill() from public, anon;
grant execute on function public.validate_material_source_skill() to authenticated;

-- Keep provenance mandatory: deleting a source must not silently turn its private questions into shared questions.
alter table public.questions
  drop constraint if exists questions_source_material_id_fkey;
alter table public.questions
  add constraint questions_source_material_id_fkey
  foreign key (source_material_id)
  references public.material_sources(id)
  on delete restrict;

