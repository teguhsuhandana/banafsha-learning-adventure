-- Correct the directional reference in L06 item 017.
update public.questions
set options_json = $j$["Di sebelah barat perpustakaan","Di sebelah timur perpustakaan","Di sebelah utara perpustakaan","Di sebelah selatan perpustakaan"]$j$::jsonb,
    answer = 'Di sebelah barat perpustakaan',
    explain = 'Taman berada di barat sekolah dan perpustakaan di timur sekolah. Jadi sekolah berada di sebelah barat perpustakaan.'
where id = 'B2M-MTH-Y2-L06-017'
  and skill_id = 'MTH-GEO-03';
