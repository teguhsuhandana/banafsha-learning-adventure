-- Quarantine the repeated Grade 2 L06 position-recall batch for a content-level rewrite.
-- These 15 items repeat the same "child places object relative to chair" stem.
-- Several assessment_indicator values contradict the direction tested by the prompt.
-- Preserve rows and answer keys; only remove them from the reviewed learner pool.
update public.questions
set quality_status = 'legacy_mapped_pending_review'
where skill_id = 'MTH-GEO-03'
  and id in (
    'B2M-MTH-Y2-L06-001','B2M-MTH-Y2-L06-003','B2M-MTH-Y2-L06-005',
    'B2M-MTH-Y2-L06-007','B2M-MTH-Y2-L06-009','B2M-MTH-Y2-L06-011',
    'B2M-MTH-Y2-L06-013','B2M-MTH-Y2-L06-015','B2M-MTH-Y2-L06-017',
    'B2M-MTH-Y2-L06-019','B2M-MTH-Y2-L06-021','B2M-MTH-Y2-L06-023',
    'B2M-MTH-Y2-L06-025','B2M-MTH-Y2-L06-027','B2M-MTH-Y2-L06-029'
  )
  and quality_status = 'reviewed_pass';
