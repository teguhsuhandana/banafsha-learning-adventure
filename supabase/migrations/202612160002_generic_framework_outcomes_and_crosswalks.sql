-- Framework outcomes preserve each curriculum's own stage system. They are
-- intentionally separate from CP outcomes, whose phase/grade constraints differ.
create table if not exists public.curriculum_framework_outcomes (
  id uuid primary key default gen_random_uuid(),
  framework_id text not null references public.curriculum_frameworks(id) on delete cascade,
  outcome_code text not null,
  source_stage text,
  stage_order smallint,
  domain text not null,
  outcome_title text not null,
  outcome_description text not null default '',
  source_section text,
  source_page text,
  source_version text,
  local_grade_level smallint check (local_grade_level is null or local_grade_level between 1 and 12),
  mapping_status text not null default 'unverified'
    check (mapping_status in ('exact','partial','related','not_equivalent','unverified')),
  is_official boolean not null default true,
  created_at timestamptz not null default now(),
  unique(framework_id, outcome_code)
);
create index if not exists curriculum_framework_outcomes_framework_idx
  on public.curriculum_framework_outcomes(framework_id, stage_order, domain);

create table if not exists public.skill_framework_outcome_mappings (
  id uuid primary key default gen_random_uuid(),
  skill_id text not null references public.skills(skill_id) on delete cascade,
  framework_outcome_id uuid not null references public.curriculum_framework_outcomes(id) on delete cascade,
  equivalence text not null default 'unverified'
    check (equivalence in ('exact','partial','related','not_equivalent','unverified')),
  local_grade_level smallint check (local_grade_level is null or local_grade_level between 1 and 12),
  rationale text not null default '',
  confidence numeric(4,3) check (confidence between 0 and 1),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  unique(skill_id, framework_outcome_id)
);
create index if not exists skill_framework_outcome_skill_idx on public.skill_framework_outcome_mappings(skill_id);
create index if not exists skill_framework_outcome_framework_idx on public.skill_framework_outcome_mappings(framework_outcome_id);

alter table public.curriculum_framework_outcomes enable row level security;
drop policy if exists "authenticated read framework outcomes" on public.curriculum_framework_outcomes;
create policy "authenticated read framework outcomes" on public.curriculum_framework_outcomes for select to authenticated using (true);
alter table public.skill_framework_outcome_mappings enable row level security;
drop policy if exists "authenticated read framework skill mappings" on public.skill_framework_outcome_mappings;
create policy "authenticated read framework skill mappings" on public.skill_framework_outcome_mappings for select to authenticated using (true);
grant select on public.curriculum_framework_outcomes, public.skill_framework_outcome_mappings to authenticated;

insert into public.curriculum_framework_outcomes
  (framework_id,outcome_code,source_stage,stage_order,domain,outcome_title,outcome_description,source_section,source_page,source_version,local_grade_level,mapping_status,is_official)
values
  ('SG-MOE-PRIMARY-MATH-2025','SG-P2-NUM-001','Primary 2',2,'Number','Numbers to 1,000 and place value','Read, write, compare and order numbers to 1,000; understand hundreds, tens and ones.','Content for Primary 2','pp. 32–34','Updated October 2025',2,'exact',true),
  ('SG-MOE-PRIMARY-MATH-2025','SG-P2-NUM-002','Primary 2',2,'Number','Number patterns and odd/even','Recognise number sequences and odd/even numbers.','Content for Primary 2','pp. 32–34','Updated October 2025',2,'exact',true),
  ('SG-MOE-PRIMARY-MATH-2025','SG-P2-OPS-001','Primary 2',2,'Number','Addition and subtraction within three digits','Use mental and written strategies for addition and subtraction of up to three-digit numbers.','Content for Primary 2','pp. 32–34','Updated October 2025',2,'exact',true),
  ('SG-MOE-PRIMARY-MATH-2025','SG-P2-OPS-002','Primary 2',2,'Number','Multiplication and division','Use multiplication tables 2, 3, 4, 5 and 10; understand division and inverse relationships.','Content for Primary 2','pp. 32–34','Updated October 2025',2,'exact',true),
  ('SG-MOE-PRIMARY-MATH-2025','SG-P2-FRA-001','Primary 2',2,'Number','Fractions as parts of a whole','Represent, compare and order unit and like fractions with denominators up to 12; add and subtract like fractions within one whole.','Content for Primary 2','pp. 32–34','Updated October 2025',2,'exact',true),
  ('SG-MOE-PRIMARY-MATH-2025','SG-P2-MEA-001','Primary 2',2,'Measure','Money, length, mass, capacity and time','Use dollars and cents, decimal notation, metres, kilograms/grams, litres and time to the nearest minute.','Content for Primary 2','pp. 32–34','Updated October 2025',2,'exact',true),
  ('SG-MOE-PRIMARY-MATH-2025','SG-P2-GEO-001','Primary 2',2,'Geometry','2D patterns and 3D shapes','Recognise and describe 2D patterns and 3D shapes.','Content for Primary 2','pp. 32–34','Updated October 2025',2,'exact',true),
  ('SG-MOE-PRIMARY-MATH-2025','SG-P2-DAT-001','Primary 2',2,'Statistics','Picture graphs with scales','Read and interpret picture graphs using scales.','Content for Primary 2','pp. 32–34','Updated October 2025',2,'exact',true),
  ('SG-MOE-PRIMARY-ENGLISH-2020','SG-EL-LISTENING-VIEWING','Primary 1–6 (syllabus-wide)',null,'Listening and Viewing','Listening and Viewing','Receptive language learning through listening and viewing.','Areas of Learning','','English Language Syllabus 2020',null,'unverified',true),
  ('SG-MOE-PRIMARY-ENGLISH-2020','SG-EL-READING-VIEWING','Primary 1–6 (syllabus-wide)',null,'Reading and Viewing','Reading and Viewing','Receptive language learning through reading and viewing.','Areas of Learning','','English Language Syllabus 2020',null,'unverified',true),
  ('SG-MOE-PRIMARY-ENGLISH-2020','SG-EL-SPEAKING-REPRESENTING','Primary 1–6 (syllabus-wide)',null,'Speaking and Representing','Speaking and Representing','Productive oral communication and representation.','Areas of Learning','','English Language Syllabus 2020',null,'unverified',true),
  ('SG-MOE-PRIMARY-ENGLISH-2020','SG-EL-WRITING-REPRESENTING','Primary 1–6 (syllabus-wide)',null,'Writing and Representing','Writing and Representing','Productive written communication and representation.','Areas of Learning','','English Language Syllabus 2020',null,'unverified',true),
  ('SG-MOE-PRIMARY-ENGLISH-2020','SG-EL-GRAMMAR','Primary 1–6 (syllabus-wide)',null,'Grammar','Grammar','Grammar knowledge integrated with language use.','Areas of Learning','','English Language Syllabus 2020',null,'unverified',true),
  ('SG-MOE-PRIMARY-ENGLISH-2020','SG-EL-VOCABULARY','Primary 1–6 (syllabus-wide)',null,'Vocabulary','Vocabulary','Vocabulary development integrated with receptive and productive language.','Areas of Learning','','English Language Syllabus 2020',null,'unverified',true),
  ('CAMBRIDGE-PRIMARY-MATH-0845-LEGACY','CAM-0845-NUMBER','Stages 1–6',null,'Number','Number','Legacy Cambridge Primary Mathematics 0845 number strand. Retain original stage progression.','Curriculum framework','','2018 Version 1',null,'unverified',true),
  ('CAMBRIDGE-PRIMARY-MATH-0845-LEGACY','CAM-0845-GEOMETRY','Stages 1–6',null,'Geometry','Geometry','Legacy Cambridge Primary Mathematics 0845 geometry strand.','Curriculum framework','','2018 Version 1',null,'unverified',true),
  ('CAMBRIDGE-PRIMARY-MATH-0845-LEGACY','CAM-0845-MEASURE','Stages 1–6',null,'Measure','Measure','Legacy Cambridge Primary Mathematics 0845 measure strand.','Curriculum framework','','2018 Version 1',null,'unverified',true),
  ('CAMBRIDGE-PRIMARY-MATH-0845-LEGACY','CAM-0845-DATA','Stages 1–6',null,'Handling data','Handling data','Legacy Cambridge Primary Mathematics 0845 handling data strand.','Curriculum framework','','2018 Version 1',null,'unverified',true),
  ('CAMBRIDGE-PRIMARY-MATH-0845-LEGACY','CAM-0845-PROBLEM-SOLVING','Stages 1–6',null,'Problem solving','Problem solving','Problem-solving processes across the legacy framework.','Curriculum framework','','2018 Version 1',null,'unverified',true),
  ('IB-PYP-PROGRAMME-OVERVIEW','PYP-WHO-WE-ARE','PYP transdisciplinary',null,'Transdisciplinary theme','Who we are','Inquiry into identity, beliefs and values, health, human relationships and what it means to be human.','Six transdisciplinary themes','','Programme brochure 2021',null,'unverified',true),
  ('IB-PYP-PROGRAMME-OVERVIEW','PYP-WHERE-PLACE-TIME','PYP transdisciplinary',null,'Transdisciplinary theme','Where we are in place and time','Inquiry into orientation in place and time, personal histories, homes, journeys and human discoveries.','Six transdisciplinary themes','','Programme brochure 2021',null,'unverified',true),
  ('IB-PYP-PROGRAMME-OVERVIEW','PYP-EXPRESS-OURSELVES','PYP transdisciplinary',null,'Transdisciplinary theme','How we express ourselves','Inquiry into ways to express ideas, feelings, nature, culture, beliefs and values.','Six transdisciplinary themes','','Programme brochure 2021',null,'unverified',true),
  ('IB-PYP-PROGRAMME-OVERVIEW','PYP-WORLD-WORKS','PYP transdisciplinary',null,'Transdisciplinary theme','How the world works','Inquiry into the natural world, its laws, human interaction, scientific and technological advances.','Six transdisciplinary themes','','Programme brochure 2021',null,'unverified',true),
  ('IB-PYP-PROGRAMME-OVERVIEW','PYP-ORGANISE-OURSELVES','PYP transdisciplinary',null,'Transdisciplinary theme','How we organise ourselves','Inquiry into human-made systems, communities, organisations and societal decision-making.','Six transdisciplinary themes','','Programme brochure 2021',null,'unverified',true),
  ('IB-PYP-PROGRAMME-OVERVIEW','PYP-SHARE-PLANET','PYP transdisciplinary',null,'Transdisciplinary theme','Sharing the planet','Inquiry into rights and responsibilities in sharing finite resources with people and living things.','Six transdisciplinary themes','','Programme brochure 2021',null,'unverified',true)
on conflict (framework_id,outcome_code) do update set
  source_stage=excluded.source_stage, stage_order=excluded.stage_order, domain=excluded.domain,
  outcome_title=excluded.outcome_title, outcome_description=excluded.outcome_description,
  source_section=excluded.source_section, source_page=excluded.source_page,
  source_version=excluded.source_version, local_grade_level=excluded.local_grade_level,
  mapping_status=excluded.mapping_status, is_official=excluded.is_official;

insert into public.skill_framework_outcome_mappings
  (skill_id,framework_outcome_id,equivalence,local_grade_level,rationale,confidence)
select s.skill_id, o.id, x.equivalence, 2, x.rationale, x.confidence
from (values
  ('MTH-SG-P2-01','SG-P2-NUM-001','exact','Skill explicitly targets numbers to 1,000 and place value.',0.98),
  ('MTH-SG-P2-02','SG-P2-OPS-001','exact','Skill explicitly targets addition and subtraction to three digits.',0.98),
  ('MTH-SG-P2-03','SG-P2-OPS-002','partial','Skill focuses on equal groups; syllabus also includes specified multiplication tables and division relationships.',0.94),
  ('MTH-SG-P2-04','SG-P2-FRA-001','partial','Skill targets visual comparison of simple fractions; full outcome also includes like-fraction operations.',0.92),
  ('MTH-SG-P2-05','SG-P2-MEA-001','partial','Skill bundles money, measurement and time; source outcome is broader and covers multiple measures.',0.92)
) as x(skill_id,outcome_code,equivalence,rationale,confidence)
join public.skills s on s.skill_id=x.skill_id
join public.curriculum_framework_outcomes o on o.outcome_code=x.outcome_code and o.framework_id='SG-MOE-PRIMARY-MATH-2025'
on conflict (skill_id,framework_outcome_id) do update set
  equivalence=excluded.equivalence, local_grade_level=excluded.local_grade_level,
  rationale=excluded.rationale, confidence=excluded.confidence;
