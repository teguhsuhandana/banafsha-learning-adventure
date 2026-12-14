-- Correct curated questions that were falsely classified as requiring external images/audio.
-- The filter is narrowed in code as well; these clearer prompts also remain compatible
-- with older production bundles that still use the broad legacy keyword gate.
update public.questions q
set prompt = v.prompt
from (values
 ('QA14-IND-049','Bacalah: Nenek bercerita tentang masa kecilnya. Cucu menyimak ceritanya dengan baik. Sikap cucu adalah …'),
 ('QA14-IND-098','Jika ingin meningkatkan kemampuan membuat ilustrasi, kita dapat …'),
 ('QA14-IPAS-067','Saat memilih bahan untuk wadah air, sifat yang paling penting adalah …'),
 ('QA14-PPK-024','Mengapa kita perlu menyimak arahan sebelum kegiatan dimulai?'),
 ('QA14-PPK-037','Mengambil keputusan bersama setelah menyimak pendapat semua anggota disebut …'),
 ('QA14-SBD-017','Jika ingin membuat ilustrasi matahari sederhana, bentuk yang sesuai untuk bagian utamanya adalah …'),
 ('QA14-SBD-018','Langkah pertama sebelum membuat karya visual adalah …'),
 ('QA14-SBD-027','Jika ingin membuat ilustrasi taman, objek yang dapat ditampilkan adalah …'),
 ('QA14-SBD-029','Membuat rancangan bentuk dengan pensil tipis sebelum memberi warna disebut …'),
 ('QA14-SBD-033','Jika hasil ilustrasi belum sesuai keinginan, kita dapat …'),
 ('QA14-SBD-065','Bernyanyi bersama teman perlu mengikuti …'),
 ('QA14-SBD-088','Saat teman menunjukkan hasil ilustrasinya, kita sebaiknya …'),
 ('QA14-SBD-090','Jika tidak menyukai warna pada sebuah karya, kita dapat berkata …'),
 ('QA14-SBD-093','Jika dua ilustrasi memiliki tema yang sama, keduanya dapat …'),
 ('QA14-SBD-096','Saat menyimak lagu, kita dapat menyebut suasana yang terasa seperti …')
) as v(id,prompt)
where q.id = v.id;
