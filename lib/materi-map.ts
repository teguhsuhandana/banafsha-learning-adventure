// Peta: materi (indikator) -> cakupan buku dan jenis soal otomatis. Dipakai halaman Buat Soal Baru
// supaya pengguna cukup memilih satu materi, lalu cakupan dan jenis soal terisi sendiri.

export type MateriInfo = {
  scopeIds: string[];
  autos: string[];
  beyondBook?: boolean;
  tip?: string;
};

export const MATERI: Record<string, MateriInfo> = {
  "MTH-01": { scopeIds: ["MAT-B1"], autos: ["count", "number50"] },
  "MTH-02": { scopeIds: ["MAT-B1"], autos: ["place"], tip: "Nilai tempat dibatasi pada bilangan sampai 50 sesuai katalog keterampilan." },
  "MTH-03": { scopeIds: ["MAT-B1"], autos: ["compare", "order"] },
  "MTH-04": { scopeIds: ["MAT-B2"], autos: ["add20"] },
  "MTH-05": { scopeIds: ["MAT-P1"], autos: [], beyondBook: true },
  "MTH-06": { scopeIds: ["MAT-B2"], autos: ["sub20"] },
  "MTH-07": { scopeIds: ["MAT-P2"], autos: [], beyondBook: true },
  "MTH-08": { scopeIds: ["MAT-B4"], autos: ["pattern"] },
  "MTH-09": { scopeIds: ["MAT-B5"], autos: ["fraction"] },
  "MTH-10": { scopeIds: ["MAT-B6"], autos: [] },
  "MTH-11": { scopeIds: ["MAT-B3"], autos: [] },
  "MTH-12": { scopeIds: ["MAT-B2", "MAT-B8"], autos: ["story20", "pictogram"] },
  "MTH-13": { scopeIds: ["MAT-X1"], autos: ["mul", "mulrepeat", "mulstory"] },
  "ENG-U1-01": { scopeIds: ["ENG-K2-2"], autos: ["eng_listen_word", "eng_listen_spelling"] },
  "ENG-U1-02": { scopeIds: ["ENG-K2-1"], autos: ["eng_listen_expression"] },
  "ENG-U2-01": { scopeIds: ["ENG-K2-3"], autos: ["eng_listen_word", "eng_listen_spelling"] },
  "ENG-U3-01": { scopeIds: ["ENG-K2-4"], autos: ["eng_color", "eng_listen_number", "eng_listen_word", "eng_listen_spelling"] },
  "ENG-PH-01": { scopeIds: ["ENG-PH"], autos: [] },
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
};
