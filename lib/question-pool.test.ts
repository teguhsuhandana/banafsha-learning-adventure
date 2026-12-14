import { describe, expect, it } from "vitest";
import { dedupeNearDuplicates, hasEnglishQuestionSentence, isGoodQuestion, questionFormKey } from "./question-pool";

describe("Matematika question language quality gate", () => {
  it("detects common English question sentences", () => {
    expect(hasEnglishQuestionSentence("Which shape has 3 straight sides and 3 corners?")).toBe(true);
    expect(hasEnglishQuestionSentence("How many apples are there?")).toBe(true);
    expect(hasEnglishQuestionSentence("Bangun datar manakah yang memiliki 3 sisi lurus dan 3 sudut?")).toBe(false);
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
