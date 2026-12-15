import { describe, expect, it } from "vitest";
import { dedupeNearDuplicates, hasEnglishQuestionSentence, isGoodQuestion, needsVisualOrAudio, questionFormKey } from "./question-pool";

describe("Non-English subject language quality gate", () => {
  it("detects common English question sentences", () => {
    expect(hasEnglishQuestionSentence("Which shape has 3 straight sides and 3 corners?")).toBe(true);
    expect(hasEnglishQuestionSentence("How many apples are there?")).toBe(true);
    expect(hasEnglishQuestionSentence("Bangun datar manakah yang memiliki 3 sisi lurus dan 3 sudut?")).toBe(false);
    expect(hasEnglishQuestionSentence("In Alya's Singapore Math practice: Calculate 100 + 100.")).toBe(true);
    expect(hasEnglishQuestionSentence("Budi walks 2 steps forward and then turns right.")).toBe(true);
  });

  it("rejects legacy bilingual or English Math questions from the playable pool", () => {
    const question = {
      id: "legacy-math-1",
      subject: "Matematika",
      prompt: "Which shape has 3 straight sides and 3 corners? (Bangun datar manakah yang memiliki 3 sisi lurus dan 3 sudut?)",
      options_json: ["Segitiga", "Persegi", "Lingkaran"],
      answer: "Segitiga",
    };
    expect(isGoodQuestion(question)).toBe(false);
  });

  it("keeps Indonesian Math and bilingual English questions eligible", () => {
    const math = {
      id: "math-id-1",
      subject: "Matematika",
      prompt: "Bangun datar apakah yang memiliki tiga sisi lurus?",
      options_json: ["Segitiga", "Persegi", "Lingkaran"],
      answer: "Segitiga",
    };
    const english = {
      id: "english-1",
      subject: "English",
      prompt: "Which shape is a triangle? (Bangun manakah yang berbentuk segitiga?)",
      options_json: ["Triangle", "Square", "Circle"],
      answer: "Triangle",
    };
    expect(isGoodQuestion(math)).toBe(true);
    expect(isGoodQuestion(english)).toBe(true);
  });
});


describe("Question variety and similarity quality control", () => {
  it("classifies different question forms for balanced sessions", () => {
    expect(questionFormKey("Lanjutkan pola bilangan berikutnya: 2, 4, 6, ...")).toBe("pola");
    expect(questionFormKey("Rina membeli 3 apel lalu membeli 2 lagi.")).toBe("cerita");
    expect(questionFormKey("Urutkan bilangan dari yang paling kecil.")).toBe("banding-urut");
  });

  it("removes near-duplicate prompts with changed numbers or names", () => {
    const questions = [
      { id: "q1", prompt: "Ibu membeli 12 apel merah di pasar untuk membuat jus buah." },
      { id: "q2", prompt: "Ibu membeli 15 apel merah di pasar untuk membuat jus buah." },
      { id: "q3", prompt: "Lanjutkan pola bilangan berikutnya dengan aturan bertambah dua setiap langkah." },
    ];
    expect(dedupeNearDuplicates(questions).map((q) => q.id)).toEqual(["q1", "q3"]);
  });

  it("prioritizes existing questions over newly generated near-duplicates", () => {
    const existing = { id: "recent-0", prompt: "Ibu membeli 12 apel merah di pasar untuk membuat jus buah." };
    const candidate = { id: "candidate-0", prompt: "Ibu membeli 15 apel merah di pasar untuk membuat jus buah." };
    expect(dedupeNearDuplicates([existing, candidate]).map((q) => q.id)).toEqual(["recent-0"]);
  });

  it("rejects English content in every non-English subject, including Singapore Math templates", () => {
    expect(isGoodQuestion({
      id: "candidate-sg-math",
      subject: "Matematika",
      prompt: "In Alya's Singapore Math practice: Calculate 100 + 100.",
      options_json: ["200", "201", "199"],
      answer: "200",
    })).toBe(false);
    expect(isGoodQuestion({
      id: "candidate-ipas",
      subject: "IPAS",
      prompt: "Which animal lives in water?",
      options_json: ["Ikan", "Kucing", "Ayam"],
      answer: "Ikan",
    })).toBe(false);
  });

  it("rejects generated English Math even when validating a new candidate", () => {
    expect(isGoodQuestion({
      id: "candidate-math",
      subject: "Matematika",
      prompt: "Which shape has 3 straight sides and 3 corners?",
      options_json: ["Segitiga", "Persegi", "Lingkaran"],
      answer: "Segitiga",
    })).toBe(false);
  });

  it("keeps short prompts that share common topic words", () => {
    const questions = [
      { id: "q1", prompt: "Berapa sisi segitiga?" },
      { id: "q2", prompt: "Berapa sudut segitiga?" },
    ];
    expect(dedupeNearDuplicates(questions)).toHaveLength(2);
  });
});


describe("phonics case-sensitive answer options", () => {
  it("keeps uppercase and lowercase letter choices distinct", () => {
    expect(isGoodQuestion({
      id: "phonics-case-1",
      subject: "English",
      prompt: "Choose the lowercase form of O.",
      options_json: ["o", "O", "p", "z"],
      answer: "o",
    })).toBe(true);
    expect(isGoodQuestion({
      id: "phonics-case-2",
      subject: "English",
      prompt: "Choose the uppercase form of v.",
      options_json: ["V", "v", "W", "A"],
      answer: "V",
    })).toBe(true);
  });
});

describe("short-answer assessment support", () => {
  it("accepts short-answer items without multiple-choice options", () => {
    expect(isGoodQuestion({
      id: "short-math-1",
      subject: "Matematika",
      q_type: "SHORT_ANSWER",
      prompt: "Berapa hasil dari 8 ditambah 5?",
      options_json: [],
      answer: "13",
    })).toBe(true);
  });

  it("rejects short-answer items that still contain choice options or have no key", () => {
    expect(isGoodQuestion({
      id: "short-math-2",
      subject: "Matematika",
      q_type: "SHORT_ANSWER",
      prompt: "Berapa hasil dari 8 ditambah 5?",
      options_json: ["12", "13", "14"],
      answer: "13",
    })).toBe(false);
    expect(isGoodQuestion({
      id: "short-math-3",
      subject: "Matematika",
      q_type: "SHORT_ANSWER",
      prompt: "Berapa hasil dari 8 ditambah 5?",
      options_json: [],
      answer: "",
    })).toBe(false);
  });
});

describe("external media reference quality gate", () => {
  it("rejects questions that explicitly require unavailable pictures, tables, or audio", () => {
    expect(needsVisualOrAudio("Perhatikan gambar berikut untuk menjawab soal.")).toBe(true);
    expect(needsVisualOrAudio("Lihat tabel di bawah ini, lalu pilih jawaban.")).toBe(true);
    expect(needsVisualOrAudio("Dengarkan audio berikut dan jawab pertanyaannya.")).toBe(true);
    expect(needsVisualOrAudio("Look at the picture and choose the correct shape.")).toBe(true);
  });

  it("rejects explicit picture questions when the visual is absent or not renderable", () => {
    const missing = {
      id: "missing-picture",
      subject: "Matematika",
      prompt: "Perhatikan gambar berikut. Bangun apakah itu?",
      options_json: ["Segitiga", "Persegi", "Lingkaran"],
      answer: "Segitiga",
    };
    const broken = { ...missing, visual: { t: "image" } };
    const rendered = {
      ...missing,
      prompt: "Gambar di atas berbentuk apa?",
      visual: { t: "shape", name: "persegi" },
    };
    expect(isGoodQuestion(missing)).toBe(false);
    expect(isGoodQuestion(broken)).toBe(false);
    expect(isGoodQuestion(rendered)).toBe(true);
  });

  it("rejects listening prompts without audio and accepts text-to-speech audio", () => {
    const missing = {
      id: "missing-audio",
      subject: "English",
      prompt: "Dengarkan kalimat berikut.",
      options_json: ["cat", "dog", "bird"],
      answer: "cat",
    };
    expect(isGoodQuestion(missing)).toBe(false);
    expect(isGoodQuestion({ ...missing, audio: "The cat is under the chair." })).toBe(true);
  });

  it("accepts pictogram prompts only with a renderable pictogram payload", () => {
    const question = {
      id: "pictogram-1",
      subject: "Matematika",
      prompt: "Piktogram berikut menunjukkan data buah. Berapa jumlah apel?",
      options_json: ["4", "5", "6"],
      answer: "5",
      visual: {
        t: "pictogram",
        items: [
          { emoji: "🍎", label: "Apel", n: 5 },
          { emoji: "🍌", label: "Pisang", n: 3 },
        ],
      },
    };
    expect(isGoodQuestion(question)).toBe(true);
  });

  it("keeps ordinary art, classroom, and listening vocabulary eligible", () => {
    expect(needsVisualOrAudio("Jika ingin meningkatkan kemampuan membuat ilustrasi, kita dapat …")).toBe(false);
    expect(needsVisualOrAudio("Langkah pertama sebelum membuat karya visual adalah …")).toBe(false);
    expect(needsVisualOrAudio("Saat menyimak lagu, kita dapat menyebut suasana yang terasa seperti …")).toBe(false);
    expect(needsVisualOrAudio("Cucu menyimak cerita nenek dengan baik.")).toBe(false);
  });

  it("does not mistake Indonesian A-B-A-B pattern notation for English", () => {
    expect(isGoodQuestion({
      id: "arts-pattern-abab",
      subject: "Seni & Budaya",
      prompt: "Eksperimen pola dan tekstur Alya: Pola ABAB yang berulang dapat dilanjutkan dengan ...",
      options_json: ["A", "C", "D", "E"],
      answer: "A",
      explain: "Setelah A-B-A-B, urutan kembali ke A.",
    })).toBe(true);
  });

  it("allows ordinary drawing and art appreciation questions through the playable quality gate", () => {
    const arts = {
      id: "arts-drawing-1",
      subject: "Seni & Budaya",
      prompt: "Jika ingin meningkatkan kemampuan membuat ilustrasi, kita dapat …",
      options_json: ["berlatih dan mencoba teknik baru", "merusak alat", "meninggalkan karya"],
      answer: "berlatih dan mencoba teknik baru",
    };
    expect(isGoodQuestion(arts)).toBe(true);
  });
});
