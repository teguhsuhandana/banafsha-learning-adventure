import { describe, expect, it } from "vitest";
import { hasEnglishQuestionSentence, isGoodQuestion } from "./question-pool";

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
