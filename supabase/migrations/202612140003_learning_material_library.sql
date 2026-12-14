-- BANAFSHA: parent-managed learning materials with private source files.
-- Apply this migration in the Supabase SQL Editor before using the upload feature.

create table if not exists public.material_sources (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  subject text not null check (length(trim(subject)) between 1 and 80),
  skill_id text references public.skills(skill_id) on delete set null,
  title text not null check (length(trim(title)) between 1 and 200),
  original_filename text not null check (length(trim(original_filename)) between 1 and 255),
  mime_type text not null,
  file_size_bytes bigint not null check (file_size_bytes between 1 and 10485760),
  storage_path text not null unique,
  extracted_text text not null default '',
  extraction_status text not null default 'needs_review'
    check (extraction_status in ('needs_review','approved','rejected','failed')),
  extraction_notes jsonb not null default '[]'::jsonb,
  page_count integer check (page_count is null or page_count between 1 and 2000),
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint material_approval_consistency check (
    (extraction_status = 'approved' and approved_at is not null)
    or (extraction_status <> 'approved' and approved_at is null)
  )
);

create index if not exists material_sources_owner_created_idx
  on public.material_sources(owner_id, created_at desc);
create index if not exists material_sources_subject_skill_idx
  on public.material_sources(subject, skill_id, extraction_status);

alter table public.material_sources enable row level security;
drop policy if exists "parents read own learning materials" on public.material_sources;
create policy "parents read own learning materials" on public.material_sources
  for select to authenticated using (owner_id = (select auth.uid()));
drop policy if exists "parents add own learning materials" on public.material_sources;
create policy "parents add own learning materials" on public.material_sources
  for insert to authenticated with check (owner_id = (select auth.uid()));
drop policy if exists "parents update own learning materials" on public.material_sources;
create policy "parents update own learning materials" on public.material_sources
  for update to authenticated using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));
drop policy if exists "parents delete own learning materials" on public.material_sources;
create policy "parents delete own learning materials" on public.material_sources
  for delete to authenticated using (owner_id = (select auth.uid()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('learning-materials', 'learning-materials', false, 10485760,
  array['application/pdf','image/jpeg','image/png','image/webp','text/plain'])
on conflict (id) do update set
  public = false,
  file_size_limit = 10485760,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "parents upload own learning material files" on storage.objects;
create policy "parents upload own learning material files" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'learning-materials'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
drop policy if exists "parents read own learning material files" on storage.objects;
create policy "parents read own learning material files" on storage.objects
  for select to authenticated using (
    bucket_id = 'learning-materials'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
drop policy if exists "parents delete own learning material files" on storage.objects;
create policy "parents delete own learning material files" on storage.objects
  for delete to authenticated using (
    bucket_id = 'learning-materials'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- Parent-owned custom subjects/topics. They do not alter the shared curriculum catalogue.
create table if not exists public.custom_learning_topics (
  id text primary key,
  owner_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  subject text not null check (length(trim(subject)) between 1 and 80),
  name text not null check (length(trim(name)) between 1 and 160),
  grade_level smallint not null default 2 check (grade_level between 1 and 12),
  created_at timestamptz not null default now(),
  unique (owner_id, subject, name)
);
create index if not exists custom_learning_topics_owner_idx
  on public.custom_learning_topics(owner_id, subject, created_at desc);
alter table public.custom_learning_topics enable row level security;
drop policy if exists "parents read own custom topics" on public.custom_learning_topics;
create policy "parents read own custom topics" on public.custom_learning_topics
  for select to authenticated using (owner_id = (select auth.uid()));
drop policy if exists "parents add own custom topics" on public.custom_learning_topics;
create policy "parents add own custom topics" on public.custom_learning_topics
  for insert to authenticated with check (owner_id = (select auth.uid()));
drop policy if exists "parents update own custom topics" on public.custom_learning_topics;
create policy "parents update own custom topics" on public.custom_learning_topics
  for update to authenticated using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));
drop policy if exists "parents delete own custom topics" on public.custom_learning_topics;
create policy "parents delete own custom topics" on public.custom_learning_topics
  for delete to authenticated using (owner_id = (select auth.uid()));

grant select, insert, update, delete on public.material_sources to authenticated;
grant select, insert, update, delete on public.custom_learning_topics to authenticated;

-- Preserve provenance and privacy for questions generated from a parent's private source.
alter table public.questions
  add column if not exists source_material_id uuid
  references public.material_sources(id) on delete set null;
create index if not exists questions_source_material_idx
  on public.questions(source_material_id);

-- Replace the shared read policy: source-derived questions remain visible only to their owner.
drop policy if exists "signed in users read questions" on public.questions;
create policy "parents read shared and own source questions" on public.questions
  for select to authenticated using (
    source_material_id is null
    or exists (
      select 1 from public.material_sources m
      where m.id = questions.source_material_id
        and m.owner_id = (select auth.uid())
    )
  );

drop policy if exists "signed in users add questions" on public.questions;
create policy "parents add shared or own source questions" on public.questions
  for insert to authenticated with check (
    created_by = (select auth.uid())
    and (
      source_material_id is null
      or exists (
        select 1 from public.material_sources m
        where m.id = questions.source_material_id
          and m.owner_id = (select auth.uid())
      )
    )
  );
