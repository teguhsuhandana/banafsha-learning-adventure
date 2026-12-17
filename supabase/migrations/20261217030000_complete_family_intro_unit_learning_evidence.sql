-- Complete learning evidence for the existing custom family-introduction unit.
-- This unit remains supplementary; its source basis is explicitly not an official curriculum claim.
update public.curriculum_unit_content
set
  common_misconceptions = '[
    "Menggunakan he untuk perempuan atau she untuk laki-laki karena belum mengaitkan kata ganti dengan orang yang dibicarakan.",
    "Menganggap this is my family sebagai pertanyaan, bukan kalimat untuk memperkenalkan keluarga.",
    "Menjawab where are you from dengan nama anggota keluarga, bukan nama tempat.",
    "Menghafal kosakata keluarga tanpa memperhatikan hubungan orang dalam konteks kalimat."
  ]'::jsonb,
  home_activities = '[
    {"activity":"Family picture talk","instructions":"Dengan pendamping, pilih foto atau gambar keluarga. Anak menunjuk 3 anggota keluarga dan menyebutkan kata bahasa Inggrisnya, misalnya mother, father, sister atau brother.","evidence":"Anak menyebutkan minimal 3 kosakata dengan benar."},
    {"activity":"He or she?","instructions":"Pendamping menyebutkan satu tokoh pada gambar. Anak memilih he atau she lalu melengkapi kalimat lisan sederhana: He is my ... atau She is my ...","evidence":"Anak memilih kata ganti yang sesuai pada 4 dari 5 contoh."},
    {"activity":"My short introduction","instructions":"Anak melengkapi dan membacakan dua kalimat: This is my family. I am from ____. Gunakan nama tempat yang benar-benar dikenal anak.","evidence":"Anak menyampaikan dua kalimat dengan makna yang dapat dipahami."}
  ]'::jsonb,
  mastery_evidence = '[
    {"indicator":"Family vocabulary","observable_evidence":"Mencocokkan atau menyebutkan sekurangnya 5 kosakata anggota keluarga berdasarkan gambar atau konteks.","threshold":"Minimal 4 dari 5 benar."},
    {"indicator":"Pronoun he/she","observable_evidence":"Memilih he atau she sesuai tokoh yang dirujuk dan melengkapi kalimat sederhana.","threshold":"Minimal 4 dari 5 konteks benar."},
    {"indicator":"Simple family introduction","observable_evidence":"Memahami dan melengkapi kalimat This is my family serta mengenali siapa yang diperkenalkan.","threshold":"Minimal 3 dari 4 tugas benar."},
    {"indicator":"Personal origin response","observable_evidence":"Memahami pertanyaan Where are you from? dan memilih atau menyampaikan nama tempat asal yang sesuai.","threshold":"Menjawab benar pada 2 konteks berbeda."}
  ]'::jsonb,
  updated_at = now()
where id = 'ENG-CUSTOM-FAMILY-INTRO'
  and content_status = 'ready';
