-- Keep every original question row and its history reference, but exclude
-- byte-for-byte equivalent question clones from the playable reviewed bank.
-- The retained row is assigned to the best-supported skill where the prompt
-- semantics are unambiguous; ambiguous groups retain their earliest mapping.

alter table public.questions
  add column if not exists duplicate_of text;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'questions_duplicate_of_fkey'
      and conrelid = 'public.questions'::regclass
  ) then
    alter table public.questions
      add constraint questions_duplicate_of_fkey
      foreign key (duplicate_of) references public.questions(id)
      on delete set null;
  end if;
end $$;

create index if not exists questions_duplicate_of_idx
  on public.questions (duplicate_of);

with classified as (
  select
    q.id,
    q.skill_id,
    q.created_at,
    case
      when lower(q.prompt) like '%which word begins with /%'
        or lower(q.prompt) like '%which letter is the first sound in %'
        then 'ENG-PHO-06'
      when lower(q.prompt) like '%blend the sounds %'
        then 'ENG-PHO-04'
      when lower(q.prompt) like '%which letters spell the word%'
        or lower(q.prompt) like '%middle sound%'
        or lower(q.prompt) like '%between the first and last letters%'
        or lower(q.prompt) like '%same middle vowel sound%'
        or lower(q.prompt) like '%another cvc word%'
        then 'ENG-PHO-05'
      when lower(q.prompt) like '%last sound in %'
        then 'ENG-PHO-03'
      when lower(q.prompt) like 'choose the correct plural of %'
        then 'ENG-S1-U03-02'
      when lower(q.prompt) like 'choose the correct sentence about %'
        then 'ENG-S2-U07-02'
      else null
    end as canonical_skill,
    row_number() over (
      partition by
        q.subject,
        lower(regexp_replace(trim(q.prompt), '\\s+', ' ', 'g')),
        coalesce(q.visual::text, ''),
        coalesce(q.audio, ''),
        q.options_json,
        q.answer
      order by
        case
          when q.skill_id = case
            when lower(q.prompt) like '%which word begins with /%'
              or lower(q.prompt) like '%which letter is the first sound in %'
              then 'ENG-PHO-06'
            when lower(q.prompt) like '%blend the sounds %' then 'ENG-PHO-04'
            when lower(q.prompt) like '%which letters spell the word%'
              or lower(q.prompt) like '%middle sound%'
              or lower(q.prompt) like '%between the first and last letters%'
              or lower(q.prompt) like '%same middle vowel sound%'
              or lower(q.prompt) like '%another cvc word%' then 'ENG-PHO-05'
            when lower(q.prompt) like '%last sound in %' then 'ENG-PHO-03'
            when lower(q.prompt) like 'choose the correct plural of %' then 'ENG-S1-U03-02'
            when lower(q.prompt) like 'choose the correct sentence about %' then 'ENG-S2-U07-02'
            else null
          end then 0
          else 1
        end,
        q.created_at,
        q.id
    ) as duplicate_rank,
    first_value(q.id) over (
      partition by
        q.subject,
        lower(regexp_replace(trim(q.prompt), '\\s+', ' ', 'g')),
        coalesce(q.visual::text, ''),
        coalesce(q.audio, ''),
        q.options_json,
        q.answer
      order by
        case
          when q.skill_id = case
            when lower(q.prompt) like '%which word begins with /%'
              or lower(q.prompt) like '%which letter is the first sound in %'
              then 'ENG-PHO-06'
            when lower(q.prompt) like '%blend the sounds %' then 'ENG-PHO-04'
            when lower(q.prompt) like '%which letters spell the word%'
              or lower(q.prompt) like '%middle sound%'
              or lower(q.prompt) like '%between the first and last letters%'
              or lower(q.prompt) like '%same middle vowel sound%'
              or lower(q.prompt) like '%another cvc word%' then 'ENG-PHO-05'
            when lower(q.prompt) like '%last sound in %' then 'ENG-PHO-03'
            when lower(q.prompt) like 'choose the correct plural of %' then 'ENG-S1-U03-02'
            when lower(q.prompt) like 'choose the correct sentence about %' then 'ENG-S2-U07-02'
            else null
          end then 0
          else 1
        end,
        q.created_at,
        q.id
    ) as canonical_id
  from public.questions q
  where q.quality_status = 'reviewed_pass'
),
kept as (
  update public.questions q
  set skill_id = c.canonical_skill
  from classified c
  where q.id = c.id
    and c.duplicate_rank = 1
    and c.canonical_skill is not null
    and q.skill_id is distinct from c.canonical_skill
  returning q.id
)
update public.questions q
set quality_status = 'duplicate_candidate',
    duplicate_of = c.canonical_id
from classified c
where q.id = c.id
  and c.duplicate_rank > 1
  and q.quality_status = 'reviewed_pass';
