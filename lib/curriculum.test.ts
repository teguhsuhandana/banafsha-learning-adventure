import { describe, expect, it } from "vitest";
import { curriculumPathForSkill, getCurriculumBand, isQuestionAllowedForPath, isSkillAllowedForPath, normalizeCurriculumPath } from "./curriculum";

describe("curriculum path guard", () => {
  it("separates Grade 2 core skills from enrichment skills", () => {
    expect(getCurriculumBand("MTH-04")).toBe("inti");
    expect(getCurriculumBand("IND-5")).toBe("inti");
    expect(getCurriculumBand("PPK-2")).toBe("inti");
    expect(getCurriculumBand("IPAS-01")).toBe("pengayaan");
    expect(getCurriculumBand("SBD-06")).toBe("inti");
    expect(getCurriculumBand("IPAS-06")).toBe("pengayaan");
    expect(getCurriculumBand("MTH-05")).toBe("pengayaan");
    expect(getCurriculumBand("MTH-13")).toBe("pengayaan");
    expect(getCurriculumBand("MTH-I01")).toBe("pengayaan");
    expect(getCurriculumBand("MTH-SG-P2-01")).toBe("inti");
    expect(getCurriculumBand("MTH-SG-P2-04")).toBe("inti");
    expect(getCurriculumBand("MTH-SG-P2-05")).toBe("inti");
    expect(getCurriculumBand("ENG-I03")).toBe("pengayaan");
    // Canonical curriculum IDs must remain visible in the catalogue and usable by recommendations.
    for (const id of ["MTH-NUM-02", "MTH-NUM-10", "MTH-ADD-03", "MTH-SUB-02", "MTH-FRA-01", "MTH-PAT-02", "MTH-GEO-04", "MTH-MEA-04", "MTH-DAT-03", "ENG-S1-U01-01", "ENG-S2-U10-02"]) {
      expect(getCurriculumBand(id)).toBe("inti");
    }
    for (const id of ["ENG-PHO-01", "ENG-PHO-06", "ENG-CAM-S2-LIS", "ENG-CAM-S2-WRITE"]) {
      expect(getCurriculumBand(id)).toBe("pengayaan");
    }
  });
  it("normalizes old book links to the strict core path", () => {
    expect(normalizeCurriculumPath("buku")).toBe("inti");
    expect(isSkillAllowedForPath("MTH-04", "buku")).toBe(true);
    expect(isSkillAllowedForPath("MTH-I01", "buku")).toBe(false);
  });
  it("blocks legacy advanced number ranges stored under core Math skills", () => {
    expect(isQuestionAllowedForPath({ skill_id: "MTH-02", subject: "Matematika", prompt: "Pada bilangan 921, angka ratusan adalah apa?" }, "inti")).toBe(false);
    expect(isQuestionAllowedForPath({ skill_id: "MTH-03", subject: "Matematika", prompt: "Urutkan bilangan 32, 75, dan 48." }, "semua")).toBe(false);
    expect(isQuestionAllowedForPath({ skill_id: "MTH-04", subject: "Matematika", prompt: "18 + 2 = ?" }, "inti")).toBe(true);
    expect(isQuestionAllowedForPath({ skill_id: "MTH-I01", subject: "Matematika", prompt: "Nilai tempat 921." }, "pengayaan")).toBe(true);
  });

  it("does not silently classify unknown or family-added skills as core", () => {
    expect(getCurriculumBand("CUSTOM-123")).toBe("tambahan");
    expect(getCurriculumBand("UNKNOWN-01")).toBe("belum-diklasifikasi");
    expect(isSkillAllowedForPath("UNKNOWN-01", "inti")).toBe(false);
    expect(isSkillAllowedForPath("UNKNOWN-01", "pengayaan")).toBe(false);
    expect(isSkillAllowedForPath("UNKNOWN-01", "semua")).toBe(true);
    expect(curriculumPathForSkill("MTH-I02")).toBe("pengayaan");
    expect(curriculumPathForSkill("ENG-S1-U01-01")).toBe("inti");
    expect(curriculumPathForSkill("ENG-CAM-S2-LIS")).toBe("pengayaan");
    expect(curriculumPathForSkill("CUSTOM-123")).toBe("semua");
  });
});
