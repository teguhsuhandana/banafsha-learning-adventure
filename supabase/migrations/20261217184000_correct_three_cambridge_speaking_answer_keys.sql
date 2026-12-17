-- Correct answer strings to match their exact option text.
update public.questions
set answer = case id
  when 'BNA-ENG-CAM41-200-003' then 'I''m fine, thank you.'
  when 'BNA-ENG-CAM41-200-028' then 'Excuse me, could you tell me how to get to the library?'
  when 'BNA-ENG-CAM41-200-035' then 'I see your point, but I think the story is exciting.'
  else answer end
where id in ('BNA-ENG-CAM41-200-003','BNA-ENG-CAM41-200-028','BNA-ENG-CAM41-200-035')
  and skill_id='ENG-CAM-S2-SPK'
  and quality_status='reviewed_pass';
