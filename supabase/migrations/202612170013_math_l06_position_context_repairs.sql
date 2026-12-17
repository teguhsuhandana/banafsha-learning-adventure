-- Clarify spatial-relation examples in Mathematics L06.
-- These are text-only prompts; none depends on a missing illustration.

begin;
update public.questions
set prompt='Gilang meletakkan boneka di dalam kotak. Di manakah benda itu?',
    explain='Boneka berada di dalam kotak, jadi posisinya disebut di dalam.'
where id='BNA-MTH-DIR68-007';

update public.questions
set prompt='Hana meletakkan sepatu di luar kotak. Di manakah benda itu?',
    explain='Sepatu berada di luar kotak, jadi posisinya disebut di luar.'
where id='BNA-MTH-DIR68-008';

update public.questions
set prompt='Iwan meletakkan botol di antara dua meja. Di manakah benda itu?',
    explain='Botol berada di antara dua meja, jadi posisinya disebut di antara.'
where id='BNA-MTH-DIR68-009';
commit;
