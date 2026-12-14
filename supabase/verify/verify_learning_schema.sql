-- Read-only verification for the current BANAFSHA six-subject learning schema.
-- Expected: 12 core/library tables with RLS enabled and 50 catalog skills.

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
