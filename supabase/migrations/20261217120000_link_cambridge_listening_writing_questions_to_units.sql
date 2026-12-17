-- Link Cambridge Listening and Writing questions to their canonical curriculum units.
-- These 65 reviewed questions were intentionally created without a unit link in the
-- initial seed. This migration repairs metadata only; it does not change quality status.
update public.questions
set curriculum_unit_id = case
  when skill_id = 'ENG-CAM-S2-LIS' then 'CAM-ESL-S2-LIS'
  when skill_id = 'ENG-CAM-S2-WRITE' then 'CAM-ESL-S2-WRITE'
  else curriculum_unit_id
end,
curriculum_unit_link_type = 'mapped'
where quality_status = 'reviewed_pass'
  and curriculum_unit_id is null
  and skill_id in ('ENG-CAM-S2-LIS','ENG-CAM-S2-WRITE');
