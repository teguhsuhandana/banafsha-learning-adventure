-- Add public 0096 strands without inventing detailed stage outcomes, preserve
-- Cambridge 0845 Stage 2 legacy data, and add IB PYP concepts + ATL taxonomy.
insert into public.curriculum_framework_outcomes
  (framework_id,outcome_code,source_stage,stage_order,domain,outcome_title,outcome_description,source_section,source_page,source_version,local_grade_level,mapping_status,is_official)
values
  ('CAMBRIDGE-PRIMARY-MATH-0096-OVERVIEW','CAM-0096-NUMBER','Primary Stages 1–6',null,'Number','Number','Public overview strand only; detailed stage objectives are not loaded or inferred.','Curriculum overview','','Current public overview',null,'unverified',true),
  ('CAMBRIDGE-PRIMARY-MATH-0096-OVERVIEW','CAM-0096-GEOMETRY-MEASURE','Primary Stages 1–6',null,'Geometry and Measure','Geometry and Measure','Public overview strand only; detailed stage objectives are not loaded or inferred.','Curriculum overview','','Current public overview',null,'unverified',true),
  ('CAMBRIDGE-PRIMARY-MATH-0096-OVERVIEW','CAM-0096-STATISTICS-PROBABILITY','Primary Stages 1–6',null,'Statistics and Probability','Statistics and Probability','Public overview strand only; detailed stage objectives are not loaded or inferred.','Curriculum overview','','Current public overview',null,'unverified',true),
  ('CAMBRIDGE-PRIMARY-MATH-0096-OVERVIEW','CAM-0096-TWM','Primary Stages 1–6',null,'Thinking and Working Mathematically','Thinking and Working Mathematically','Cross-cutting mathematical thinking process in the current 0096 public overview.','Curriculum overview','','Current public overview',null,'unverified',true),
  ('CAMBRIDGE-PRIMARY-MATH-0845-LEGACY','CAM-0845-S2-NUM-100','Stage 2',2,'Number','Numbers to 100','Stage 2 number content includes working with numbers to 100. Preserve as legacy stage data; no local-grade equivalence asserted.','Stage 2','','2018 Version 1',null,'unverified',true),
  ('IB-PYP-PROGRAMME-OVERVIEW','PYP-CONCEPT-FORM','PYP key concept',null,'Key concepts','Form','Conceptual lens: what is it like?','Key concepts','','Programme brochure 2021',null,'unverified',true),
  ('IB-PYP-PROGRAMME-OVERVIEW','PYP-CONCEPT-FUNCTION','PYP key concept',null,'Key concepts','Function','Conceptual lens: how does it work?','Key concepts','','Programme brochure 2021',null,'unverified',true),
  ('IB-PYP-PROGRAMME-OVERVIEW','PYP-CONCEPT-CAUSATION','PYP key concept',null,'Key concepts','Causation','Conceptual lens: why is it as it is?','Key concepts','','Programme brochure 2021',null,'unverified',true),
  ('IB-PYP-PROGRAMME-OVERVIEW','PYP-CONCEPT-CHANGE','PYP key concept',null,'Key concepts','Change','Conceptual lens: how is it changing?','Key concepts','','Programme brochure 2021',null,'unverified',true),
  ('IB-PYP-PROGRAMME-OVERVIEW','PYP-CONCEPT-CONNECTION','PYP key concept',null,'Key concepts','Connection','Conceptual lens: how is it connected to other things?','Key concepts','','Programme brochure 2021',null,'unverified',true),
  ('IB-PYP-PROGRAMME-OVERVIEW','PYP-CONCEPT-PERSPECTIVE','PYP key concept',null,'Key concepts','Perspective','Conceptual lens: what are the points of view?','Key concepts','','Programme brochure 2021',null,'unverified',true),
  ('IB-PYP-PROGRAMME-OVERVIEW','PYP-CONCEPT-RESPONSIBILITY','PYP key concept',null,'Key concepts','Responsibility','Conceptual lens: what is our responsibility?','Key concepts','','Programme brochure 2021',null,'unverified',true),
  ('IB-PYP-PROGRAMME-OVERVIEW','PYP-ATL-THINKING','PYP approaches to learning',null,'ATL','Thinking','Thinking skills across inquiry and learning.','Approaches to Learning','','Programme brochure 2021',null,'unverified',true),
  ('IB-PYP-PROGRAMME-OVERVIEW','PYP-ATL-RESEARCH','PYP approaches to learning',null,'ATL','Research','Research skills across inquiry and learning.','Approaches to Learning','','Programme brochure 2021',null,'unverified',true),
  ('IB-PYP-PROGRAMME-OVERVIEW','PYP-ATL-COMMUNICATION','PYP approaches to learning',null,'ATL','Communication','Communication skills across inquiry and learning.','Approaches to Learning','','Programme brochure 2021',null,'unverified',true),
  ('IB-PYP-PROGRAMME-OVERVIEW','PYP-ATL-SOCIAL','PYP approaches to learning',null,'ATL','Social','Social skills across inquiry and learning.','Approaches to Learning','','Programme brochure 2021',null,'unverified',true),
  ('IB-PYP-PROGRAMME-OVERVIEW','PYP-ATL-SELF-MANAGEMENT','PYP approaches to learning',null,'ATL','Self-management','Self-management skills across inquiry and learning.','Approaches to Learning','','Programme brochure 2021',null,'unverified',true)
on conflict (framework_id,outcome_code) do update set
  source_stage=excluded.source_stage, stage_order=excluded.stage_order, domain=excluded.domain,
  outcome_title=excluded.outcome_title, outcome_description=excluded.outcome_description,
  source_section=excluded.source_section, source_page=excluded.source_page,
  source_version=excluded.source_version, local_grade_level=excluded.local_grade_level,
  mapping_status=excluded.mapping_status, is_official=excluded.is_official;

-- Broad related mapping to CP Fase A only; not an exact one-to-one equivalence.
insert into public.curriculum_skill_outcome_mappings
  (skill_id,outcome_id,equivalence,local_grade_level,rationale,confidence)
select s.skill_id, o.id, 'related', 2,
  'Keterampilan kelas 2 berada dalam CP Fase A; hubungan ini bersifat payung fase, bukan kesetaraan satu kompetensi dengan satu capaian.', 0.70
from public.skills s
join public.curriculum_outcomes o on o.subject=s.subject and o.phase='A' and o.framework_id='ID-CP-SD-046-2025'
where s.grade_level=2 and s.subject in ('Matematika','Bahasa Indonesia','Pendidikan Pancasila','Seni & Budaya')
on conflict (skill_id,outcome_id) do update set
  equivalence=excluded.equivalence, local_grade_level=excluded.local_grade_level,
  rationale=excluded.rationale, confidence=excluded.confidence;
