import { describe, expect, it } from "vitest";
import { buildGenerationPrompt, SCOPES, SYSTEM_V3 } from "./assessment-prompt";

describe("subject-specific language and question variety", () => {
  it("requires bilingual support only for English questions", () => {
    const english = buildGenerationPrompt({
      subject: "English",
      scopes: SCOPES.filter((scope) => scope.id === "ENG-I1"),
      extraText: "Everyday vocabulary",
      difficulty: "Campuran",
      count: 10,
      avoidList: "",
      optionCount: 4,
    });
    const math = buildGenerationPrompt({
      subject: "Matematika",
      scopes: SCOPES.filter((scope) => scope.id === "MAT-I5"),
      extraText: "International enrichment",
      difficulty: "Campuran",
      count: 10,
      avoidList: "",
      optionCount: 4,
    });

    expect(SYSTEM_V3).toContain('HANYA jika mata pelajaran adalah "English"');
    expect(SYSTEM_V3).toContain('Jika mata pelajaran adalah "Matematika"');
    expect(english).toContain('mata pelajaran "English"');
    expect(math).toContain('mata pelajaran "Matematika"');
    expect(english).toContain("terjemahan atau bantuan Bahasa Indonesia");
    expect(math).toContain("gunakan Bahasa Indonesia saja");
    expect(math).toContain("Jangan menambahkan kalimat atau terjemahan Bahasa Inggris");
  });

  it("sets a concrete minimum variety target for a ten-question batch", () => {
    expect(SYSTEM_V3).toContain("sedikitnya 6 bentuk/struktur soal");
    expect(SYSTEM_V3).toContain("Jangan hanya mengganti nama atau angka");
  });
});
