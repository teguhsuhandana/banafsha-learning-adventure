-- Add covering indexes for foreign keys flagged by the database advisor.
create index if not exists curriculum_skill_outcome_mappings_reviewed_by_idx
  on public.curriculum_skill_outcome_mappings (reviewed_by);
create index if not exists curriculum_skill_prerequisites_prerequisite_skill_id_idx
  on public.curriculum_skill_prerequisites (prerequisite_skill_id);
create index if not exists curriculum_unit_content_outcome_id_idx
  on public.curriculum_unit_content (outcome_id);
create index if not exists curriculum_unit_content_primary_skill_id_idx
  on public.curriculum_unit_content (primary_skill_id);
create index if not exists learning_evidence_created_by_idx
  on public.learning_evidence (created_by);
create index if not exists learning_notes_student_id_idx
  on public.learning_notes (student_id);
create index if not exists material_curriculum_alignments_outcome_id_idx
  on public.material_curriculum_alignments (outcome_id);
create index if not exists material_sources_framework_id_idx
  on public.material_sources (framework_id);
create index if not exists mistakes_student_id_idx
  on public.mistakes (student_id);
create index if not exists question_attempt_responses_question_id_idx
  on public.question_attempt_responses (question_id);
create index if not exists question_flags_student_id_idx
  on public.question_flags (student_id);
create index if not exists questions_created_by_idx
  on public.questions (created_by);
create index if not exists study_sessions_parent_id_idx
  on public.study_sessions (parent_id);

-- Remove the redundant duplicate index; keep the older canonical index.
drop index if exists public.question_results_attempt_id_idx;

-- Avoid per-row re-evaluation of auth.uid() in the material alignment policy.
drop policy if exists "parents manage own material alignments"
  on public.material_curriculum_alignments;

create policy "parents manage own material alignments"
  on public.material_curriculum_alignments
  for all
  to authenticated
  using (
    owner_id = (select auth.uid())
    and exists (
      select 1 from public.material_sources m
      where m.id = material_curriculum_alignments.material_id
        and m.owner_id = (select auth.uid())
    )
  )
  with check (
    owner_id = (select auth.uid())
    and exists (
      select 1 from public.material_sources m
      where m.id = material_curriculum_alignments.material_id
        and m.owner_id = (select auth.uid())
    )
  );
