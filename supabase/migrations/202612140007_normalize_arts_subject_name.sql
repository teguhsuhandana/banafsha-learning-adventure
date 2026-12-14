-- Normalize the six art skills under the same subject shown by the BANAFSHA app.
-- Kept as a separate correction for databases where migration 006 was already applied.
update public.skills
set subject = 'Seni & Budaya',
    domain = case skill_id
      when 'SBD-01' then 'Seni rupa'
      when 'SBD-02' then 'Seni rupa'
      when 'SBD-03' then 'Seni rupa dan kriya'
      when 'SBD-04' then 'Seni musik'
      when 'SBD-05' then 'Seni gerak'
      when 'SBD-06' then 'Apresiasi seni'
      else domain
    end
where skill_id in ('SBD-01','SBD-02','SBD-03','SBD-04','SBD-05','SBD-06');
