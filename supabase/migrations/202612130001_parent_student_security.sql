-- BANAFSHA Learning 2.0
-- Initial schema for a NEW, empty Supabase project.
-- Compatible with current BANAFSHA learning screens and isolates every parent's records.
-- Do not run this against the legacy Supabase project.

create extension if not exists pgcrypto;

-- Parent accounts and child profiles.
create table if not exists public.parent_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Orang Tua',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.parent_profiles(user_id) on delete cascade,
  full_name text not null check (length(trim(full_name)) between 1 and 100),
  grade_level smallint not null default 2 check (grade_level between 1 and 12),
  avatar_key text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists students_parent_name_unique
  on public.students(parent_id, lower(full_name));
create index if not exists students_parent_id_idx on public.students(parent_id);

-- Shared learning catalogue. Only signed-in parents can read the question bank.
create table if not exists public.skills (
  skill_id text primary key,
  subject text not null,
  domain text,
  name text not null,
  grade_level smallint check (grade_level is null or grade_level between 1 and 12),
  created_at timestamptz not null default now()
);

-- Starter competency catalogue used by the current BANAFSHA generator.
insert into public.skills (skill_id, subject, domain, name, grade_level) values
  ('MTH-01', 'Matematika', 'Bilangan', 'Membilang dan menulis bilangan sampai 50', 2),
  ('MTH-02', 'Matematika', 'Bilangan', 'Nilai tempat puluhan dan satuan', 2),
  ('MTH-03', 'Matematika', 'Bilangan', 'Membandingkan dan mengurutkan bilangan', 2),
  ('MTH-04', 'Matematika', 'Operasi hitung', 'Penjumlahan sampai 20', 2),
  ('MTH-05', 'Matematika', 'Pengayaan', 'Penjumlahan bersusun sampai 100', 2),
  ('MTH-06', 'Matematika', 'Operasi hitung', 'Pengurangan sampai 20', 2),
  ('MTH-07', 'Matematika', 'Pengayaan', 'Pengurangan bersusun sampai 100', 2),
  ('MTH-08', 'Matematika', 'Pola dan posisi', 'Posisi dan pola berulang', 2),
  ('MTH-09', 'Matematika', 'Pecahan', 'Setengah dan seperempat', 2),
  ('MTH-10', 'Matematika', 'Pengukuran', 'Berat, jam, dan lama waktu', 2),
  ('MTH-11', 'Matematika', 'Geometri', 'Bangun datar dan bangun ruang', 2),
  ('MTH-12', 'Matematika', 'Data dan soal cerita', 'Soal cerita dan piktogram', 2),
  ('MTH-13', 'Matematika', 'Pengayaan', 'Perkalian 1, 2, dan 3', 2),
  ('ENG-U1-01', 'English', 'Unit 1', 'Kosakata anggota keluarga', 2),
  ('ENG-U1-02', 'English', 'Unit 1', 'Salam dan memperkenalkan diri', 2),
  ('ENG-U2-01', 'English', 'Unit 2', 'Benda-benda di kelas', 2),
  ('ENG-U3-01', 'English', 'Unit 3', 'Warna dan angka', 2),
  ('ENG-PH-01', 'English', 'Phonics', 'Bunyi dan pelafalan dasar', 2),
  ('IND-1', 'Bahasa Indonesia', 'Bab 1', 'Mengenal perasaan', 2),
  ('IND-2', 'Bahasa Indonesia', 'Bab 2', 'Menjaga kesehatan', 2),
  ('IND-3', 'Bahasa Indonesia', 'Bab 3', 'Berhati-hati di mana saja', 2),
  ('IND-4', 'Bahasa Indonesia', 'Bab 4', 'Keluargaku unik', 2),
  ('IND-5', 'Bahasa Indonesia', 'Bab 5', 'Berteman dalam keragaman', 2),
  ('IND-6', 'Bahasa Indonesia', 'Bab 6', 'Bijak memakai uang', 2),
  ('IND-7', 'Bahasa Indonesia', 'Bab 7', 'Sayang lingkungan', 2),
  ('IND-8', 'Bahasa Indonesia', 'Bab 8', 'Hobi yang jadi prestasi', 2),
  ('PPK-1', 'Pendidikan Pancasila', 'Bab 1', 'Aku patuh aturan', 2),
  ('PPK-2', 'Pendidikan Pancasila', 'Bab 2', 'Aku berperilaku Pancasila', 2),
  ('PPK-3', 'Pendidikan Pancasila', 'Bab 3', 'Aku dan teman', 2),
  ('PPK-4', 'Pendidikan Pancasila', 'Bab 4', 'Aku peduli lingkungan', 2)
on conflict (skill_id) do nothing;

create table if not exists public.questions (
  id text primary key,
  skill_id text,
  subject text not null,
  q_type text not null default 'MCQ',
  difficulty text,
  prompt text not null,
  options_json jsonb not null default '[]'::jsonb,
  answer text not null,
  explain text,
  audio text,
  visual jsonb,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists questions_subject_idx on public.questions(subject);
create index if not exists questions_skill_id_idx on public.questions(skill_id);
create index if not exists questions_created_at_idx on public.questions(created_at desc);

-- Learning records keep the current screen's student_name fields for compatibility.
-- A trigger links each name to a student owned by the signed-in parent.
create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.parent_profiles(user_id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  student_name text not null,
  subject text,
  total_questions integer not null check (total_questions > 0),
  correct_count integer not null default 0 check (correct_count between 0 and total_questions),
  score_pct numeric(5,2) not null default 0 check (score_pct between 0 and 100),
  duration_sec integer not null default 0 check (duration_sec >= 0),
  created_at timestamptz not null default now()
);
create index if not exists quiz_attempts_parent_created_idx on public.quiz_attempts(parent_id, created_at desc);
create index if not exists quiz_attempts_student_created_idx on public.quiz_attempts(student_id, created_at desc);

create table if not exists public.question_results (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.parent_profiles(user_id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  student_name text not null,
  subject text not null,
  skill_id text,
  question_id text,
  is_correct boolean not null,
  created_at timestamptz not null default now()
);
create index if not exists question_results_parent_created_idx on public.question_results(parent_id, created_at desc);
create index if not exists question_results_student_subject_idx on public.question_results(student_id, subject, created_at desc);

create table if not exists public.mistakes (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.parent_profiles(user_id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  student_name text not null,
  subject text not null,
  question_prompt text not null,
  wrong_answer text,
  correct_answer text,
  created_at timestamptz not null default now()
);
create index if not exists mistakes_parent_created_idx on public.mistakes(parent_id, created_at desc);

create table if not exists public.question_flags (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.parent_profiles(user_id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  student_name text not null,
  question_id text not null,
  created_at timestamptz not null default now()
);
create index if not exists question_flags_parent_created_idx on public.question_flags(parent_id, created_at desc);

create table if not exists public.learning_notes (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.parent_profiles(user_id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  student_name text not null,
  note text not null check (length(trim(note)) between 1 and 5000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists learning_notes_parent_created_idx on public.learning_notes(parent_id, created_at desc);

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
create index if not exists study_sessions_student_created_idx on public.study_sessions(student_id, created_at desc);

-- Create a parent profile after email registration.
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
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), 'Orang Tua')
  )
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_parent_profile on auth.users;
create trigger on_auth_user_created_parent_profile
  after insert on auth.users
  for each row execute procedure public.handle_new_parent_user();

-- Fill parent_id/student_id on legacy-compatible inserts, without trusting a
-- student name supplied by a different account. The same parent can reuse a
-- child name; another parent can never see or attach to that child's record.
create or replace function public.attach_parent_and_student()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_parent uuid;
  resolved_student uuid;
  clean_name text;
begin
  current_parent := auth.uid();
  if current_parent is null then
    raise exception 'Authentication required';
  end if;

  clean_name := nullif(trim(new.student_name), '');
  if clean_name is null then
    raise exception 'Student name is required';
  end if;

  insert into public.parent_profiles (user_id)
  values (current_parent)
  on conflict (user_id) do nothing;

  insert into public.students (parent_id, full_name, grade_level)
  values (current_parent, clean_name, 2)
  on conflict (parent_id, lower(full_name))
  do update set full_name = excluded.full_name
  returning id into resolved_student;

  new.parent_id := current_parent;
  new.student_id := resolved_student;
  new.student_name := clean_name;
  return new;
end;
$$;

drop trigger if exists attach_parent_student_quiz_attempts on public.quiz_attempts;
create trigger attach_parent_student_quiz_attempts
  before insert on public.quiz_attempts
  for each row execute procedure public.attach_parent_and_student();

drop trigger if exists attach_parent_student_question_results on public.question_results;
create trigger attach_parent_student_question_results
  before insert on public.question_results
  for each row execute procedure public.attach_parent_and_student();

drop trigger if exists attach_parent_student_mistakes on public.mistakes;
create trigger attach_parent_student_mistakes
  before insert on public.mistakes
  for each row execute procedure public.attach_parent_and_student();

drop trigger if exists attach_parent_student_question_flags on public.question_flags;
create trigger attach_parent_student_question_flags
  before insert on public.question_flags
  for each row execute procedure public.attach_parent_and_student();

drop trigger if exists attach_parent_student_learning_notes on public.learning_notes;
create trigger attach_parent_student_learning_notes
  before insert on public.learning_notes
  for each row execute procedure public.attach_parent_and_student();

-- Enable row-level security on every table.
alter table public.parent_profiles enable row level security;
alter table public.students enable row level security;
alter table public.skills enable row level security;
alter table public.questions enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.question_results enable row level security;
alter table public.mistakes enable row level security;
alter table public.question_flags enable row level security;
alter table public.learning_notes enable row level security;
alter table public.study_sessions enable row level security;

-- Parent profiles and children: a parent can only access their own records.
drop policy if exists "parent reads own profile" on public.parent_profiles;
create policy "parent reads own profile" on public.parent_profiles
  for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "parent updates own profile" on public.parent_profiles;
create policy "parent updates own profile" on public.parent_profiles
  for update to authenticated using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists "parent manages own students" on public.students;
create policy "parent manages own students" on public.students
  for all to authenticated using (parent_id = (select auth.uid()))
  with check (parent_id = (select auth.uid()));

-- The catalogue is shared among authenticated families. Anonymous visitors
-- cannot read it; signed-in users can add questions but cannot edit/delete them.
drop policy if exists "signed in users read skills" on public.skills;
create policy "signed in users read skills" on public.skills
  for select to authenticated using (true);
drop policy if exists "signed in users read questions" on public.questions;
create policy "signed in users read questions" on public.questions
  for select to authenticated using (true);
drop policy if exists "signed in users add questions" on public.questions;
create policy "signed in users add questions" on public.questions
  for insert to authenticated with check (created_by = (select auth.uid()));

-- A trigger assigns created_by; this prevents a client from impersonating another user.
create or replace function public.set_question_creator()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  new.created_by := auth.uid();
  return new;
end;
$$;
drop trigger if exists set_question_creator_before_insert on public.questions;
create trigger set_question_creator_before_insert
  before insert on public.questions
  for each row execute procedure public.set_question_creator();

-- Each family can only read or add its own learning history.
drop policy if exists "parent reads own quiz attempts" on public.quiz_attempts;
create policy "parent reads own quiz attempts" on public.quiz_attempts
  for select to authenticated using (parent_id = (select auth.uid()));
drop policy if exists "parent adds own quiz attempts" on public.quiz_attempts;
create policy "parent adds own quiz attempts" on public.quiz_attempts
  for insert to authenticated with check (
    parent_id = (select auth.uid()) and exists (
      select 1 from public.students s
      where s.id = quiz_attempts.student_id and s.parent_id = (select auth.uid())
    )
  );

drop policy if exists "parent reads own question results" on public.question_results;
create policy "parent reads own question results" on public.question_results
  for select to authenticated using (parent_id = (select auth.uid()));
drop policy if exists "parent adds own question results" on public.question_results;
create policy "parent adds own question results" on public.question_results
  for insert to authenticated with check (
    parent_id = (select auth.uid()) and exists (
      select 1 from public.students s
      where s.id = question_results.student_id and s.parent_id = (select auth.uid())
    )
  );

drop policy if exists "parent reads own mistakes" on public.mistakes;
create policy "parent reads own mistakes" on public.mistakes
  for select to authenticated using (parent_id = (select auth.uid()));
drop policy if exists "parent adds own mistakes" on public.mistakes;
create policy "parent adds own mistakes" on public.mistakes
  for insert to authenticated with check (
    parent_id = (select auth.uid()) and exists (
      select 1 from public.students s
      where s.id = mistakes.student_id and s.parent_id = (select auth.uid())
    )
  );

drop policy if exists "parent reads own question flags" on public.question_flags;
create policy "parent reads own question flags" on public.question_flags
  for select to authenticated using (parent_id = (select auth.uid()));
drop policy if exists "parent adds own question flags" on public.question_flags;
create policy "parent adds own question flags" on public.question_flags
  for insert to authenticated with check (
    parent_id = (select auth.uid()) and exists (
      select 1 from public.students s
      where s.id = question_flags.student_id and s.parent_id = (select auth.uid())
    )
  );

drop policy if exists "parent manages own learning notes" on public.learning_notes;
create policy "parent manages own learning notes" on public.learning_notes
  for all to authenticated
  using (parent_id = (select auth.uid()))
  with check (
    parent_id = (select auth.uid()) and exists (
      select 1 from public.students s
      where s.id = learning_notes.student_id and s.parent_id = (select auth.uid())
    )
  );

drop policy if exists "parent manages own study sessions" on public.study_sessions;
create policy "parent manages own study sessions" on public.study_sessions
  for all to authenticated
  using (parent_id = (select auth.uid()))
  with check (
    parent_id = (select auth.uid()) and exists (
      select 1 from public.students s
      where s.id = study_sessions.student_id and s.parent_id = (select auth.uid())
    )
  );

-- Explicit SQL privileges; RLS policies above further restrict which rows are visible.
grant usage on schema public to authenticated;
revoke all on public.parent_profiles, public.students, public.skills, public.questions,
  public.quiz_attempts, public.question_results, public.mistakes,
  public.question_flags, public.learning_notes, public.study_sessions from anon;

grant select, update on public.parent_profiles to authenticated;
grant select, insert, update, delete on public.students to authenticated;
grant select on public.skills to authenticated;
grant select, insert on public.questions to authenticated;
grant select, insert on public.quiz_attempts to authenticated;
grant select, insert on public.question_results to authenticated;
grant select, insert on public.mistakes to authenticated;
grant select, insert on public.question_flags to authenticated;
grant select, insert, update, delete on public.learning_notes to authenticated;
grant select, insert, update, delete on public.study_sessions to authenticated;

-- No policy is granted to anon. Public visitors cannot access family data,
-- the question bank, or the learning catalogue.
