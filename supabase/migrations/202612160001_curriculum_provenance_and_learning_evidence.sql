-- Preserve original framework stages and many-to-many curriculum equivalence.
-- Add a unified evidence ledger for productive and project-based learning.

alter table public.curriculum_frameworks
  add column if not exists source_edition text,
  add column if not exists source_published_at date,
  add column if not exists source_status text not null default 'verified',
  add column if not exists jurisdiction text,
  add column if not exists language_code text;

alter table public.curriculum_outcomes
  add column if not exists source_stage text,
  add column if not exists source_section text,
  add column if not exists source_version text,
  add column if not exists local_grade_level smallint check (local_grade_level is null or local_grade_level between 1 and 12),
  add column if not exists mapping_status text not null default 'unverified'
    check (mapping_status in ('exact','partial','related','not_equivalent','unverified'));

create table if not exists public.curriculum_skill_outcome_mappings (
  id uuid primary key default gen_random_uuid(),
  skill_id text not null references public.skills(skill_id) on delete cascade,
  outcome_id text not null references public.curriculum_outcomes(id) on delete cascade,
  equivalence text not null default 'unverified'
    check (equivalence in ('exact','partial','related','not_equivalent','unverified')),
  local_grade_level smallint check (local_grade_level is null or local_grade_level between 1 and 12),
  source_stage text,
  source_section text,
  rationale text not null default '',
  confidence numeric(4,3) check (confidence between 0 and 1),
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  unique(skill_id, outcome_id)
);
create index if not exists curriculum_skill_outcome_skill_idx
  on public.curriculum_skill_outcome_mappings(skill_id);
create index if not exists curriculum_skill_outcome_outcome_idx
  on public.curriculum_skill_outcome_mappings(outcome_id);

create table if not exists public.learning_evidence (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  created_by uuid not null default auth.uid() references auth.users(id) on delete cascade,
  evidence_type text not null check (evidence_type in
    ('reading','writing','speaking','listening','practice','project','observation','portfolio','reflection','presentation')),
  subject text not null,
  skill_id text references public.skills(skill_id) on delete set null,
  title text not null check (length(trim(title)) between 1 and 200),
  description text not null default '',
  evidence_url text,
  rubric jsonb not null default '{}'::jsonb,
  score numeric(5,2) check (score is null or score between 0 and 100),
  confidence text not null default 'observed' check (confidence in ('observed','teacher_reviewed','parent_reported','self_reported','ai_suggested')),
  observed_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists learning_evidence_student_date_idx
  on public.learning_evidence(student_id, observed_at desc);
create index if not exists learning_evidence_student_type_idx
  on public.learning_evidence(student_id, evidence_type, observed_at desc);
create index if not exists learning_evidence_skill_idx
  on public.learning_evidence(skill_id, observed_at desc);

alter table public.curriculum_skill_outcome_mappings enable row level security;
 drop policy if exists "authenticated read curriculum skill mappings" on public.curriculum_skill_outcome_mappings;
create policy "authenticated read curriculum skill mappings"
  on public.curriculum_skill_outcome_mappings for select to authenticated using (true);

grant select on public.curriculum_skill_outcome_mappings to authenticated;

alter table public.learning_evidence enable row level security;
drop policy if exists "parents manage own learning evidence" on public.learning_evidence;
create policy "parents manage own learning evidence"
  on public.learning_evidence for all to authenticated
  using (exists (
    select 1 from public.students s
    where s.id = learning_evidence.student_id and s.parent_id = (select auth.uid())
  ))
  with check (
    created_by = (select auth.uid()) and exists (
      select 1 from public.students s
      where s.id = learning_evidence.student_id and s.parent_id = (select auth.uid())
    )
  );

grant select, insert, update, delete on public.learning_evidence to authenticated;

-- Preserve the provenance of the supplied international references. Cambridge
-- 0845 is explicitly marked legacy; 0096 is overview-only until a full official
-- framework document is supplied and verified.
insert into public.curriculum_frameworks
  (id,title,authority,document_number,version_label,source_edition,source_published_at,source_status,jurisdiction,language_code,source_url,is_official,notes)
values
  ('SG-MOE-PRIMARY-ENGLISH-2020','Singapore English Language Syllabus 2020 · Primary','Singapore Ministry of Education',null,'2020','English Language Syllabus 2020 Primary',null,'verified','Singapore','en','https://www.moe.gov.sg/education/syllabuses/english-language',true,'Six Areas of Learning: Listening and Viewing; Reading and Viewing; Speaking and Representing; Writing and Representing; Grammar; Vocabulary. Primary-wide outcomes are not automatically CEFR or local Grade 2 equivalents.'),
  ('CAMBRIDGE-PRIMARY-MATH-0845-LEGACY','Cambridge Primary Mathematics 0845 · Legacy framework','Cambridge International','0845','2018 Version 1','Cambridge Primary Mathematics Curriculum Framework 2018',date '2019-02-01','legacy','International','en','https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-primary/curriculum/',true,'Legacy syllabus supplied by parent. Retain original Stages 1–6; do not equate directly with Indonesian grades or current 0096.'),
  ('CAMBRIDGE-PRIMARY-MATH-0096-OVERVIEW','Cambridge Primary Mathematics 0096 · Public overview','Cambridge International','0096','Current public overview','Cambridge Primary Mathematics 0096',null,'overview_only','International','en','https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-primary/curriculum/',true,'Overview only: Number; Geometry and Measure; Statistics and Probability; Thinking and Working Mathematically. Detailed stage outcomes remain unverified until the full official framework is available.'),
  ('IB-PYP-PROGRAMME-OVERVIEW','IB Primary Years Programme · Programme overview','International Baccalaureate',null,'Programme overview 2021','PYP Programme Brochure',date '2021-01-01','verified','International','en','https://www.ibo.org/programmes/primary-years-programme/',true,'Transdisciplinary inquiry framework. Not a grade-level linear syllabus; retain themes, concepts, ATL and evidence of learning.' )
on conflict (id) do update set
  title=excluded.title, authority=excluded.authority, document_number=excluded.document_number,
  version_label=excluded.version_label, source_edition=excluded.source_edition,
  source_published_at=excluded.source_published_at, source_status=excluded.source_status,
  jurisdiction=excluded.jurisdiction, language_code=excluded.language_code,
  source_url=excluded.source_url, is_official=excluded.is_official, notes=excluded.notes;
