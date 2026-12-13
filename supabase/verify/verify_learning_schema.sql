-- Read-only verification after running the BANAFSHA Learning 2.0 migration.
-- Expected: 10 tables with rowsecurity=true, 30 seeded skills, and policies listed below.

select
  tablename,
  rowsecurity as rls_enabled
from pg_tables
where schemaname = 'public'
  and tablename in (
    'parent_profiles', 'students', 'skills', 'questions',
    'quiz_attempts', 'question_results', 'mistakes',
    'question_flags', 'learning_notes', 'study_sessions'
  )
order by tablename;

select count(*) as seeded_skill_count
from public.skills;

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
    'question_flags', 'learning_notes', 'study_sessions'
  )
order by tablename, policyname;
