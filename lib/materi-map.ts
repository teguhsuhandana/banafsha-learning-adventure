// Peta: materi (indikator) -> cakupan buku dan jenis soal otomatis. Dipakai halaman Buat Soal Baru
// supaya pengguna cukup memilih satu materi, lalu cakupan dan jenis soal terisi sendiri.

export type MateriInfo = {
  scopeIds: string[];
  autos: string[];
  beyondBook?: boolean;
  tip?: string;
};

export const MATERI: Record<string, MateriInfo> = {
  "MTH-01": { scopeIds: ["MAT-B1"], autos: ["count", "number50"], beyondBook: true, tip: "Jalur inti sampai 50 dan pengayaan international bertahap sampai 1.000." },
  "MTH-02": { scopeIds: ["MAT-B1"], autos: ["place"], beyondBook: true, tip: "Nilai tempat puluhan-satuan, lalu ratusan-puluhan-satuan sebagai pengayaan." },
  "MTH-03": { scopeIds: ["MAT-B1"], autos: ["compare", "order"], beyondBook: true },
  "MTH-04": { scopeIds: ["MAT-B2"], autos: ["add20"], beyondBook: true, tip: "Mulai dari operasi sampai 20, lanjut strategi hitung dan penjumlahan sampai 1.000." },
  "MTH-05": { scopeIds: ["MAT-P1"], autos: [], beyondBook: true },
  "MTH-06": { scopeIds: ["MAT-B2"], autos: ["sub20"], beyondBook: true, tip: "Mulai dari operasi sampai 20, lanjut strategi pengurangan dan regrouping sampai 1.000." },
  "MTH-07": { scopeIds: ["MAT-P2"], autos: [], beyondBook: true },
  "MTH-08": { scopeIds: ["MAT-B4"], autos: ["pattern"] },
  "MTH-09": { scopeIds: ["MAT-B5"], autos: ["fraction"] },
  "MTH-10": { scopeIds: ["MAT-B6"], autos: [], beyondBook: true },
  "MTH-11": { scopeIds: ["MAT-B3"], autos: [], beyondBook: true },
  "MTH-12": { scopeIds: ["MAT-B2", "MAT-B8"], autos: ["story20", "pictogram"], beyondBook: true },
  "MTH-13": { scopeIds: ["MAT-X1"], autos: ["mul", "mulrepeat", "mulstory"], beyondBook: true, tip: "Pengayaan bertahap: perkalian, tabel 2/5/10, lalu pembagian sebagai berbagi sama rata." },
  "ENG-U1-01": { scopeIds: ["ENG-K2-2"], autos: ["eng_listen_word", "eng_listen_spelling"], tip: "Perluas family ke kosakata keseharian Pre-A1/A1." },
  "ENG-U1-02": { scopeIds: ["ENG-K2-1"], autos: ["eng_listen_expression"], tip: "Latih percakapan, perkenalan, likes, kemampuan, instruksi, dan kalimat sederhana." },
  "ENG-U2-01": { scopeIds: ["ENG-K2-3"], autos: ["eng_listen_word", "eng_listen_spelling"] },
  "ENG-U3-01": { scopeIds: ["ENG-K2-4"], autos: ["eng_color", "eng_listen_number", "eng_listen_word", "eng_listen_spelling"], tip: "Perluas angka, warna, tema kosakata, phonics, membaca dan instruksi sederhana." },
  "ENG-PH-01": { scopeIds: ["ENG-PH"], autos: [], tip: "Dari bunyi awal ke CVC, rhyming, sight words, dan teks pendek." },
  "MTH-I01": { scopeIds: ["MAT-I1"], autos: [], beyondBook: true, tip: "Pengayaan internasional bertahap: bilangan sampai 1.000, nilai tempat, garis bilangan, estimasi." },
  "MTH-I02": { scopeIds: ["MAT-I2"], autos: [], beyondBook: true, tip: "Strategi hitung mental, membuat 10/100, regrouping, bilangan hilang, dan soal cerita." },
  "MTH-I03": { scopeIds: ["MAT-I3"], autos: [], beyondBook: true, tip: "Kelompok sama banyak, array, tabel 2/5/10, dan pembagian sebagai sharing atau grouping." },
  "MTH-I04": { scopeIds: ["MAT-I4"], autos: [], beyondBook: true, tip: "Panjang, massa, kapasitas, jam, kalender, uang, dan kembalian sederhana." },
  "MTH-I05": { scopeIds: ["MAT-I5"], autos: [], beyondBook: true, tip: "Bangun 2D/3D, simetri, pecahan unit, data, pola, dan penalaran." },
  "ENG-I01": { scopeIds: ["ENG-I1"], autos: [], beyondBook: true, tip: "Kosakata tematik sehari-hari Pre-A1 menuju A1 dengan bantuan arti Bahasa Indonesia." },
  "ENG-I02": { scopeIds: ["ENG-I2"], autos: [], beyondBook: true, tip: "Ungkapan dan kalimat pendek untuk komunikasi sehari-hari dengan terjemahan pendukung." },
  "ENG-I03": { scopeIds: ["ENG-I3"], autos: [], beyondBook: true, tip: "Phonics, CVC words, sight words, membaca teks mini, dan memahami instruksi pendek." },
  "IND-1": { scopeIds: ["IND-1"], autos: [] },
  "IND-2": { scopeIds: ["IND-2"], autos: [] },
  "IND-3": { scopeIds: ["IND-3"], autos: [] },
  "IND-4": { scopeIds: ["IND-4"], autos: [] },
  "IND-5": { scopeIds: ["IND-5"], autos: [] },
  "IND-6": { scopeIds: ["IND-6"], autos: [] },
  "IND-7": { scopeIds: ["IND-7"], autos: [] },
  "IND-8": { scopeIds: ["IND-8"], autos: [] },
  "PPK-1": { scopeIds: ["PPK-1"], autos: [] },
  "PPK-2": { scopeIds: ["PPK-2"], autos: [] },
  "PPK-3": { scopeIds: ["PPK-3"], autos: [] },
  "PPK-4": { scopeIds: ["PPK-4"], autos: [] },
  "IPAS-01": { scopeIds: ["IPAS-1"], autos: [] },
  "IPAS-02": { scopeIds: ["IPAS-2"], autos: [] },
  "IPAS-03": { scopeIds: ["IPAS-3"], autos: [] },
  "IPAS-04": { scopeIds: ["IPAS-4"], autos: [] },
  "IPAS-05": { scopeIds: ["IPAS-5"], autos: [] },
  "IPAS-06": { scopeIds: ["IPAS-6"], autos: [] },
  "SBD-01": { scopeIds: ["SBD-1"], autos: [] },
  "SBD-02": { scopeIds: ["SBD-2"], autos: [] },
  "SBD-03": { scopeIds: ["SBD-3"], autos: [] },
  "SBD-04": { scopeIds: ["SBD-4"], autos: [] },
  "SBD-05": { scopeIds: ["SBD-5"], autos: [] },
  "SBD-06": { scopeIds: ["SBD-6"], autos: [] },
};
