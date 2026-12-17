-- Repair malformed MCQ choice arrays introduced by comma-joined option serialization.
-- Safe records are reconstructed only when exactly three other array entries match
-- three of the four comma-separated parts. Ambiguous records are quarantined.
begin;
with candidates as (
  select q.id, q.options_json, j.ordinality,
         string_to_array(j.value, ',') as parts
  from public.questions q
  cross join lateral jsonb_array_elements_text(q.options_json)
    with ordinality as j(value, ordinality)
  where q.quality_status = 'reviewed_pass'
    and q.q_type = 'MCQ'
    and jsonb_typeof(q.options_json) = 'array'
    and jsonb_array_length(q.options_json) = 4
    and (length(j.value) - length(replace(j.value, ',', ''))) = 3
),
repairable as (
  select c.id, c.options_json, c.ordinality,
         (select p.part from unnest(c.parts) as p(part)
          where not exists (
            select 1 from jsonb_array_elements_text(c.options_json) as o(value)
            where o.value <> (c.options_json ->> ((c.ordinality - 1)::int))
              and o.value = p.part
          ) limit 1) as missing_choice,
         (select count(*) from unnest(c.parts) as p(part)
          where exists (
            select 1 from jsonb_array_elements_text(c.options_json) as o(value)
            where o.value <> (c.options_json ->> ((c.ordinality - 1)::int))
              and o.value = p.part
          )) as matched_existing
  from candidates c
),
safe_repairs as (
  select id, options_json, ordinality, missing_choice
  from repairable where matched_existing = 3 and missing_choice is not null
)
update public.questions q
set options_json = jsonb_set(s.options_json, array[(s.ordinality - 1)::text], to_jsonb(s.missing_choice), false)
from safe_repairs s where q.id = s.id;

with suspicious as (
  select distinct q.id
  from public.questions q
  cross join lateral jsonb_array_elements_text(q.options_json) j(value)
  where q.quality_status = 'reviewed_pass'
    and q.q_type = 'MCQ'
    and jsonb_typeof(q.options_json) = 'array'
    and jsonb_array_length(q.options_json) = 4
    and (length(j.value) - length(replace(j.value, ',', ''))) >= 2
    and (select count(*) from jsonb_array_elements_text(q.options_json) o(value)
         where o.value <> j.value and position(o.value in j.value) > 0) = 3
)
update public.questions q
set quality_status = 'legacy_mapped_pending_review'
from suspicious s
where q.id = s.id
  and exists (select 1 from jsonb_array_elements_text(q.options_json) j(value)
              where (length(j.value) - length(replace(j.value, ',', ''))) >= 2);
commit;
