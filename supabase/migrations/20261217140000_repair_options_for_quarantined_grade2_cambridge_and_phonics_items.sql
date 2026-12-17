-- Structural repair only: all 20 rows remain quarantined pending content review.
-- The concatenated choices were reconstructed from the original option fragments.
-- Three-choice items are permitted; this migration does not promote quality_status.
update public.questions
set options_json = case id
  when 'BNA-ENG-CAM41-200-003' then $j$["I am fine, thank you.","My bag is under.","I am a chair.","It is Tuesday."]$j$::jsonb
  when 'BNA-ENG-CAM41-200-005' then $j$["May I borrow your ruler, please?","I ruler borrow yesterday.","You are ruler.","Give ruler now!"]$j$::jsonb
  when 'BNA-ENG-CAM41-200-010' then $j$["No, I can't.","Yes, I am swim.","No, I do swimming.","I can not to swim."]$j$::jsonb
  when 'BNA-ENG-CAM41-200-011' then $j$["Can you help me, please?","Help book now!","You help is book.","I am help."]$j$::jsonb
  when 'BNA-ENG-CAM41-200-015' then $j$["May I open the window, please?","I window open yesterday.","Open window me!","Where window are?"]$j$::jsonb
  when 'BNA-ENG-CAM41-200-028' then $j$["Excuse me, how can I get to the library?","Where old is library?","How many library are?","Library is yesterday?"]$j$::jsonb
  when 'BNA-ENG-CAM41-200-030' then $j$["Good night, teacher.","I'm sorry I'm late.","You wait yesterday.","I am late pencil."]$j$::jsonb
  when 'BNA-ENG-CAM41-200-035' then $j$["I see your point, but I think it is exciting.","You are wrong!","I am story yesterday.","Funny is a pencil."]$j$::jsonb
  when 'BNA-ENG-CAM41-200-038' then $j$["Excuse me, I can't hear the audio clearly. Could you play it again?","Audio is bad. Stop!","I am not audio.","Where sound yesterday?"]$j$::jsonb
  when 'BNA-ENG-PHO4-200-006' then $j$["/s/","/m/","/t/"]$j$::jsonb
  when 'BNA-ENG-PHO4-200-007' then $j$["/p/","/n/","/t/"]$j$::jsonb
  when 'BNA-ENG-PHO4-200-011' then $j$["/t/","/n/","/p/"]$j$::jsonb
  when 'BNA-ENG-PHO4-200-019' then $j$["/p/","/t/","/n/"]$j$::jsonb
  when 'BNA-ENG-PHO4-200-022' then $j$["/m/","/s/","/t/"]$j$::jsonb
  when 'BNA-ENG-PHO4-200-023' then $j$["/p/","/t/","/n/"]$j$::jsonb
  when 'BNA-ENG-PHO4-200-059' then $j$["tap","tep","top"]$j$::jsonb
  when 'BNA-ENG-PHO4-200-062' then $j$["rad","red","rod"]$j$::jsonb
  when 'BNA-ENG-PHO4-200-065' then $j$["han","hon","hen"]$j$::jsonb
  when 'BNA-ENG-PHO3-200-023' then $j$["k","d","m"]$j$::jsonb
  when 'BNA-ENG-PHO3-200-031' then $j$["c","r","b"]$j$::jsonb
  else options_json
end
where id in (
  'BNA-ENG-CAM41-200-003','BNA-ENG-CAM41-200-005','BNA-ENG-CAM41-200-010',
  'BNA-ENG-CAM41-200-011','BNA-ENG-CAM41-200-015','BNA-ENG-CAM41-200-028',
  'BNA-ENG-CAM41-200-030','BNA-ENG-CAM41-200-035','BNA-ENG-CAM41-200-038',
  'BNA-ENG-PHO4-200-006','BNA-ENG-PHO4-200-007','BNA-ENG-PHO4-200-011',
  'BNA-ENG-PHO4-200-019','BNA-ENG-PHO4-200-022','BNA-ENG-PHO4-200-023',
  'BNA-ENG-PHO4-200-059','BNA-ENG-PHO4-200-062','BNA-ENG-PHO4-200-065',
  'BNA-ENG-PHO3-200-023','BNA-ENG-PHO3-200-031'
)
and quality_status = 'legacy_mapped_pending_review';
