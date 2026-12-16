-- Repair question-to-unit coverage only where the skill maps to exactly
-- one curriculum unit. Ambiguous mappings remain untouched.
with unique_skill_unit_matches as (
  select
    q.id as question_id,
    min(u.id) as unit_id
  from public.questions q
  join public.curriculum_unit_content u
    on u.subject = q.subject
   and (
     u.primary_skill_id = q.skill_id
     or u.skill_ids @> to_jsonb(array[q.skill_id])
   )
  where q.curriculum_unit_id is null
  group by q.id
  having count(distinct u.id) = 1
)
update public.questions q
set curriculum_unit_id = m.unit_id,
    curriculum_unit_link_type = 'mapped'
from unique_skill_unit_matches m
where q.id = m.question_id
  and q.curriculum_unit_id is null;

-- Two existing English curriculum units had valid content and questions but no
-- bank-progress target rows. Add the standard target so they are tracked instead
-- of appearing as orphan curriculum references.
insert into public.curriculum_question_bank_targets (unit_id)
values ('CAM-ESL-S2-SPK'), ('ENG-CUSTOM-FAMILY-INTRO')
on conflict (unit_id) do nothing;
