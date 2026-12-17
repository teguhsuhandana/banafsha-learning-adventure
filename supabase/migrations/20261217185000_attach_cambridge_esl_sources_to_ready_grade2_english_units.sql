-- Attach Cambridge Primary English as a Second Language (0057) provenance to the seven ready English units that lacked a source URL.
update public.curriculum_unit_content
set source_url='https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-primary/curriculum/english-as-a-second-language/',
    source_basis='Cambridge Primary English as a Second Language (0057), a suitable international framework for learners who speak another language at home. This phonics path is an age-appropriate BANAFSHA adaptation of the Product Master sequence (letters → letter sounds → short vowels → CVC → blending → sound identification); it is not a claim of exact Stage 2 framework mapping because the complete progression grid is access-controlled.'
where id in ('ENG-PHO-U01','ENG-PHO-U02','ENG-PHO-U03','ENG-PHO-U04','ENG-PHO-U05','ENG-PHO-U06')
  and content_status='ready';

update public.curriculum_unit_content
set source_url='https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-primary/curriculum/english-as-a-second-language/',
    source_basis='Cambridge Primary English as a Second Language (0057), Stage 1–2 communication in familiar everyday contexts, integrated listening, speaking, reading, writing and Use of English. The family-introduction theme is also part of the BANAFSHA Product Master R2 sequence; this unit is an adapted theme, not an exact Cambridge assessment task.'
where id='ENG-CUSTOM-FAMILY-INTRO'
  and content_status='ready';
