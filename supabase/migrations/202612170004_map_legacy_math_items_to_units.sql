-- Map five legacy integrated mathematics items to the unit that best
-- matches their actual prompt content. No question text or answer is changed.
update public.questions
set curriculum_unit_id = case id
  when 'BNA-MTH-I05-01' then 'MTH-Y2-L05' -- 2D shape properties
  when 'BNA-MTH-I05-02' then 'MTH-Y2-L03' -- one quarter of a whole
  when 'BNA-MTH-I05-03' then 'MTH-Y2-L09' -- reading simple data
  when 'BNA-MTH-I05-04' then 'SGM2-01'    -- number sequences and patterns
  when 'BNA-MTH-I05-05' then 'SGM2-03'    -- equal groups / early multiplication
end,
curriculum_unit_link_type = 'mapped'
where id in (
  'BNA-MTH-I05-01',
  'BNA-MTH-I05-02',
  'BNA-MTH-I05-03',
  'BNA-MTH-I05-04',
  'BNA-MTH-I05-05'
)
and curriculum_unit_id is null;
