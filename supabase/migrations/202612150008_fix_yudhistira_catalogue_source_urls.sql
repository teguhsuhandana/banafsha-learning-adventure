-- Replace provisional product slugs with the verified official Yudhistira SD/MI catalogue URL.
update public.curriculum_frameworks
set source_url='https://www.buy.yudhistira-gi.co.id/product/c/sdmi'
where id in ('BANAFSHA-YUDHISTIRA-MATH2-2026','BANAFSHA-YUDHISTIRA-ENG2-2026');
update public.curriculum_reference_books
set source_url='https://www.buy.yudhistira-gi.co.id/product/c/sdmi'
where id in ('YUDH-MAT-KLS2','YUDH-ENG-KLS2');
update public.curriculum_unit_content
set source_url='https://www.buy.yudhistira-gi.co.id/product/c/sdmi'
where framework_id in ('BANAFSHA-YUDHISTIRA-MATH2-2026','BANAFSHA-YUDHISTIRA-ENG2-2026');
