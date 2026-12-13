-- BANAFSHA Learning 2.0
-- Initial parent/student ownership model for a NEW Supabase project.
-- Apply only to the new, empty BANAFSHA Learning 2.0 database.
-- Never run this against the legacy application's database.

create extension if not exists pgcrypto;

create table if not exists public.parent_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Parent',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.parent_profiles(user_id) on delete cascade,
  full_name text not null check (length(trim(full_name)) between 1 and 100),
  grade_level smallint not null check (grade_level between 1 and 12),
  avatar_key text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.parent_profiles(user_id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  subject text not null,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  duration_seconds integer check (duration_seconds is null or duration_seconds >= 0),
  created_at timestamptz not null default now(),
  constraint study_sessions_time_check check (ended_at is null or ended_at >= started_at)
);

create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.parent_profiles(user_id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  subject text not null,
  grade_level smallint not null check (grade_level between 1 and 12),
  score numeric(6,2) check (score is null or score between 0 and 100),
  total_questions integer not null check (total_questions > 0),
  correct_answers integer not null default 0 check (correct_answers between 0 and total_questions),
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.question_results (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.parent_profiles(user_id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  attempt_id uuid not null references public.quiz_attempts(id) on delete cascade,
  question_key text not null,
  is_correct boolean not null,
  answer_text text,
  created_at timestamptz not null default now()
);

create table if not exists public.learning_notes (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.parent_profiles(user_id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  note text not null check (length(trim(note)) between 1 and 5000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists students_parent_id_idx on public.students(parent_id);
create index if not exists study_sessions_student_created_idx on public.study_sessions(student_id, created_at desc);
create index if not exists quiz_attempts_student_created_idx on public.quiz_attempts(student_id, created_at desc);
create index if not exists question_results_attempt_idx on public.question_results(attempt_id);
create index if not exists learning_notes_student_created_idx on public.learning_notes(student_id, created_at desc);

-- Create a parent profile automatically when a Supabase Auth account is created.
create or replace function public.handle_new_parent_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.parent_profiles (user_id, display_name)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), 'Parent')
  )
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_parent_profile on auth.users;
create trigger on_auth_user_created_parent_profile
  after insert on auth.users
  for each row execute procedure public.handle_new_parent_user();

-- Enable RLS on every table containing parent/student data.
alter table public.parent_profiles enable row level security;
alter table public.students enable row level security;
alter table public.study_sessions enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.question_results enable row level security;
alter table public.learning_notes enable row level security;

-- Parent profile: a signed-in user can only see and update their own profile.
drop policy if exists "parent reads own profile" on public.parent_profiles;
create policy "parent reads own profile"
  on public.parent_profiles for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "parent updates own profile" on public.parent_profiles;
create policy "parent updates own profile"
  on public.parent_profiles for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- Student profiles: ownership is anchored to the authenticated parent.
drop policy if exists "parent manages own students" on public.students;
create policy "parent manages own students"
  on public.students for all to authenticated
  using (parent_id = (select auth.uid()))
  with check (parent_id = (select auth.uid()));

-- Learning records: both parent_id and student ownership must match.
drop policy if exists "parent reads own study sessions" on public.study_sessions;
create policy "parent reads own study sessions"
  on public.study_sessions for select to authenticated
  using (
    parent_id = (select auth.uid())
    and exists (
      select 1 from public.students s
      where s.id = study_sessions.student_id
        and s.parent_id = (select auth.uid())
    )
  );

drop policy if exists "parent inserts own study sessions" on public.study_sessions;
create policy "parent inserts own study sessions"
  on public.study_sessions for insert to authenticated
  with check (
    parent_id = (select auth.uid())
    and exists (
      select 1 from public.students s
      where s.id = study_sessions.student_id
        and s.parent_id = (select auth.uid())
    )
  );

drop policy if exists "parent updates own study sessions" on public.study_sessions;
create policy "parent updates own study sessions"
  on public.study_sessions for update to authenticated
  using (parent_id = (select auth.uid()))
  with check (
    parent_id = (select auth.uid())
    and exists (
      select 1 from public.students s
      where s.id = study_sessions.student_id
        and s.parent_id = (select auth.uid())
    )
  );

drop policy if exists "parent reads own quiz attempts" on public.quiz_attempts;
create policy "parent reads own quiz attempts"
  on public.quiz_attempts for select to authenticated
  using (
    parent_id = (select auth.uid())
    and exists (
      select 1 from public.students s
      where s.id = quiz_attempts.student_id
        and s.parent_id = (select auth.uid())
    )
  );

drop policy if exists "parent inserts own quiz attempts" on public.quiz_attempts;
create policy "parent inserts own quiz attempts"
  on public.quiz_attempts for insert to authenticated
  with check (
    parent_id = (select auth.uid())
    and exists (
      select 1 from public.students s
      where s.id = quiz_attempts.student_id
        and s.parent_id = (select auth.uid())
    )
  );

drop policy if exists "parent updates own quiz attempts" on public.quiz_attempts;
create policy "parent updates own quiz attempts"
  on public.quiz_attempts for update to authenticated
  using (parent_id = (select auth.uid()))
  with check (
    parent_id = (select auth.uid())
    and exists (
      select 1 from public.students s
      where s.id = quiz_attempts.student_id
        and s.parent_id = (select auth.uid())
    )
  );

drop policy if exists "parent reads own question results" on public.question_results;
create policy "parent reads own question results"
  on public.question_results for select to authenticated
  using (
    parent_id = (select auth.uid())
    and exists (
      select 1 from public.students s
      where s.id = question_results.student_id
        and s.parent_id = (select auth.uid())
    )
  );

drop policy if exists "parent inserts own question results" on public.question_results;
create policy "parent inserts own question results"
  on public.question_results for insert to authenticated
  with check (
    parent_id = (select auth.uid())
    and exists (
      select 1 from public.students s
      where s.id = question_results.student_id
        and s.parent_id = (select auth.uid())
    )
    and exists (
      select 1 from public.quiz_attempts q
      where q.id = question_results.attempt_id
        and q.student_id = question_results.student_id
        and q.parent_id = (select auth.uid())
    )
  );

drop policy if exists "parent manages own learning notes" on public.learning_notes;
create policy "parent manages own learning notes"
  on public.learning_notes for all to authenticated
  using (
    parent_id = (select auth.uid())
    and exists (
      select 1 from public.students s
      where s.id = learning_notes.student_id
        and s.parent_id = (select auth.uid())
    )
  )
  with check (
    parent_id = (select auth.uid())
    and exists (
      select 1 from public.students s
      where s.id = learning_notes.student_id
        and s.parent_id = (select auth.uid())
    )
  );

-- No anon policies are created. Unauthenticated visitors receive no access
-- to private parent, student, session, quiz, result, or note records.
