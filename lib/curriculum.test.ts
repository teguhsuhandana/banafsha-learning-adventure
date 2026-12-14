import { describe, expect, it } from "vitest";
import { curriculumPathForSkill, getCurriculumBand, isSkillAllowedForPath, normalizeCurriculumPath } from "./curriculum";

describe("curriculum path guard", () => {
  it("separates Grade 2 core skills from enrichment skills", () => {
    expect(getCurriculumBand("MTH-04")).toBe("inti");
    expect(getCurriculumBand("IND-5")).toBe("inti");
    expect(getCurriculumBand("PPK-2")).toBe("inti");
    expect(getCurriculumBand("IPAS-01")).toBe("inti");
    expect(getCurriculumBand("SBD-06")).toBe("inti");
    expect(getCurriculumBand("MTH-05")).toBe("pengayaan");
    expect(getCurriculumBand("MTH-13")).toBe("pengayaan");
    expect(getCurriculumBand("MTH-I01")).toBe("pengayaan");
    expect(getCurriculumBand("ENG-I03")).toBe("pengayaan");
  });
  it("normalizes old book links to the strict core path", () => {
    expect(normalizeCurriculumPath("buku")).toBe("inti");
    expect(isSkillAllowedForPath("MTH-04", "buku")).toBe(true);
    expect(isSkillAllowedForPath("MTH-I01", "buku")).toBe(false);
  });
  it("does not silently classify unknown or family-added skills as core", () => {
    expect(getCurriculumBand("CUSTOM-123")).toBe("tambahan");
    expect(getCurriculumBand("UNKNOWN-01")).toBe("belum-diklasifikasi");
    expect(isSkillAllowedForPath("UNKNOWN-01", "inti")).toBe(false);
    expect(isSkillAllowedForPath("UNKNOWN-01", "pengayaan")).toBe(false);
    expect(isSkillAllowedForPath("UNKNOWN-01", "semua")).toBe(true);
    expect(curriculumPathForSkill("MTH-I02")).toBe("pengayaan");
    expect(curriculumPathForSkill("CUSTOM-123")).toBe("semua");
  });
});
