-- Refine nine Cambridge Speaking warm-up prompts with plausible distractors.
-- The learner follows each selection with voluntary, ungraded spoken repetition and transcript capture.
update public.questions
set
 prompt = case id
  when 'BNA-ENG-CAM41-200-003' then 'A classmate asks, “How are you today?” Which answer is friendly and polite?'
  when 'BNA-ENG-CAM41-200-005' then 'You need to use a classmate’s ruler for a moment. Which sentence politely asks to borrow it?'
  when 'BNA-ENG-CAM41-200-010' then 'A friend asks, “Can you swim?” You cannot swim yet. What should you answer?'
  when 'BNA-ENG-CAM41-200-011' then 'You cannot understand the instructions in your book. Which sentence politely asks someone for help?'
  when 'BNA-ENG-CAM41-200-015' then 'The classroom is warm. You want permission to open the window. What should you ask?'
  when 'BNA-ENG-CAM41-200-028' then 'You are near the school gate. Which sentence politely asks someone to explain the way to the library?'
  when 'BNA-ENG-CAM41-200-030' then 'You arrive after the lesson has started. What is a polite way to speak to your teacher?'
  when 'BNA-ENG-CAM41-200-035' then 'Your partner says, “The story is funny.” You have a different opinion. Which sentence disagrees politely?'
  when 'BNA-ENG-CAM41-200-038' then 'The recording is too quiet to understand. Which sentence politely explains the problem and asks to hear it again?'
  else prompt end,
 options_json = case id
  when 'BNA-ENG-CAM41-200-003' then $j$["I'm fine, thank you.","I'm seven years old.","I'm from Indonesia.","I have a blue bag."]$j$::jsonb
  when 'BNA-ENG-CAM41-200-005' then $j$["May I borrow your ruler, please?","May I borrow your pencil, please?","Could you lend me your book?","Can I borrow you ruler?"]$j$::jsonb
  when 'BNA-ENG-CAM41-200-010' then $j$["No, I can't.","Yes, I can.","No, I don't.","Yes, I do."]$j$::jsonb
  when 'BNA-ENG-CAM41-200-011' then $j$["Can you help me, please?","Can you show me your new book?","Do you need help with your book?","I can help you with that."]$j$::jsonb
  when 'BNA-ENG-CAM41-200-015' then $j$["May I open the window, please?","Can you close the window, please?","The window is open now.","I opened the window yesterday."]$j$::jsonb
  when 'BNA-ENG-CAM41-200-028' then $j$["Excuse me, could you tell me how to get to the library?","Excuse me, could you tell me what time the library closes?","Excuse me, could you tell me where the bus stop is?","Excuse me, could you tell me how many books are there?"]$j$::jsonb
  when 'BNA-ENG-CAM41-200-030' then $j$["I'm sorry I'm late.","I'm sorry I forgot my homework.","I'm sorry I lost my pencil.","I'm sorry I was absent yesterday."]$j$::jsonb
  when 'BNA-ENG-CAM41-200-035' then $j$["I see your point, but I think the story is exciting.","I agree, the story is funny.","I don't like reading stories.","The story has many pages."]$j$::jsonb
  when 'BNA-ENG-CAM41-200-038' then $j$["Excuse me, I can't hear the audio clearly. Could you play it again?","Excuse me, could you make the audio louder?","The audio is too loud for me.","I heard the first part of the audio."]$j$::jsonb
  else options_json end,
 explain = case id
  when 'BNA-ENG-CAM41-200-003' then '“I’m fine, thank you.” directly answers “How are you?” and includes a polite expression of thanks.'
  when 'BNA-ENG-CAM41-200-005' then '“May I borrow your ruler, please?” asks permission to use the correct object and includes “please”.'
  when 'BNA-ENG-CAM41-200-010' then '“No, I can’t.” answers the question with the correct negative form of can.'
  when 'BNA-ENG-CAM41-200-011' then '“Can you help me, please?” politely asks another person to help with the instructions.'
  when 'BNA-ENG-CAM41-200-015' then '“May I open the window, please?” asks permission before doing the action.'
  when 'BNA-ENG-CAM41-200-028' then '“Could you tell me how to get to the library?” politely asks for directions to the correct place.'
  when 'BNA-ENG-CAM41-200-030' then '“I’m sorry I’m late.” acknowledges arriving late and apologizes politely.'
  when 'BNA-ENG-CAM41-200-035' then '“I see your point, but...” acknowledges the partner’s view before giving a different opinion politely.'
  when 'BNA-ENG-CAM41-200-038' then 'The sentence explains the problem clearly and politely asks the teacher to play the recording again.'
  else explain end,
 assessment_indicator='Memilih ungkapan lisan yang sesuai konteks, kemudian mengucapkannya sebagai latihan berbicara tanpa penilaian skor.',
 cognitive_level='Apply',
 quality_status='reviewed_pass'
where skill_id='ENG-CAM-S2-SPK'
  and id in ('BNA-ENG-CAM41-200-003','BNA-ENG-CAM41-200-005','BNA-ENG-CAM41-200-010','BNA-ENG-CAM41-200-011','BNA-ENG-CAM41-200-015','BNA-ENG-CAM41-200-028','BNA-ENG-CAM41-200-030','BNA-ENG-CAM41-200-035','BNA-ENG-CAM41-200-038')
  and quality_status='legacy_mapped_pending_review';
