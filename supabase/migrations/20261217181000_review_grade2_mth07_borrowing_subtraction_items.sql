-- Promote five Grade 2 MTH-07 borrowing-subtraction items after arithmetic and key review.
update public.questions
set quality_status='reviewed_pass',
    cognitive_level='Apply',
    assessment_indicator='Menyelesaikan pengurangan bersusun dua angka dengan teknik meminjam pada konteks sehari-hari.'
where id in (
 'AI-1797470454611-0-elerr',
 'AI-1797470454611-1-x91t5',
 'AI-1797470454611-2-s3yt1',
 'AI-1797470454611-3-ufxi4',
 'AI-1797470454611-4-4xk1f'
)
and skill_id='MTH-07'
and curriculum_unit_id='SGM2-02'
and quality_status='legacy_mapped_pending_review'
and options_json @> jsonb_build_array(answer);
