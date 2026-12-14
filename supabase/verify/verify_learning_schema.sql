-- Read-only verification for the current BANAFSHA six-subject learning schema.
-- Expected: six subjects, 50 skills, 600 curated starter questions, and RLS on core tables.

select
  tablename,
  rowsecurity as rls_enabled
from pg_tables
where schemaname = 'public'
  and tablename in (
    'parent_profiles', 'students', 'skills', 'questions',
    'quiz_attempts', 'question_results', 'mistakes',
    'question_flags', 'learning_notes', 'study_sessions',
    'material_sources', 'custom_learning_topics'
  )
order by tablename;

select
  count(*) as seeded_skill_count,
  count(*) filter (where grade_level = 2) as grade_2_skill_count
from public.skills;

select subject, count(*) as skill_count
from public.skills
group by subject
order by subject;

select expected.skill_id
from (values
  ('IPAS-01'), ('IPAS-02'), ('IPAS-03'), ('IPAS-04'), ('IPAS-05'), ('IPAS-06'),
  ('SBD-01'), ('SBD-02'), ('SBD-03'), ('SBD-04'), ('SBD-05'), ('SBD-06')
) as expected(skill_id)
left join public.skills actual using (skill_id)
where actual.skill_id is null;

select
  count(*) as curated_question_count,
  count(distinct id) as unique_question_ids,
  count(distinct lower(trim(prompt))) as unique_prompts,
  count(*) filter (where not (options_json @> jsonb_build_array(answer))) as keys_missing_from_options,
  count(*) filter (where jsonb_array_length(options_json) not between 3 and 4) as invalid_option_counts
from public.questions
where id like 'QA14-%';

select count(*) as prompts_still_misclassified_by_legacy_media_filter
from public.questions
where id like 'QA14-%'
  and (prompt ilike '%gambar%' or prompt ilike '%perhatikan%' or prompt ilike '%diagram%'
       or prompt ilike '%tabel%' or prompt ilike '%foto%' or prompt ilike '%dengarkan%'
       or prompt ilike '%listen to%' or prompt ilike '%look at the picture%');

select subject, count(*) as curated_questions,
       count(distinct skill_id) as skills_covered
from public.questions
where id like 'QA14-%'
group by subject
order by subject;

select
  tablename,
  policyname,
  roles,
  cmd
from pg_policies
where schemaname = 'public'
  and tablename in (
    'parent_profiles', 'students', 'skills', 'questions',
    'quiz_attempts', 'question_results', 'mistakes',
    'question_flags', 'learning_notes', 'study_sessions',
    'material_sources', 'custom_learning_topics'
  )
order by tablename, policyname;
