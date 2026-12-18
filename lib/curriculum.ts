export type CurriculumBand = "inti" | "pengayaan" | "tambahan" | "belum-diklasifikasi";
export type CurriculumPath = "inti" | "pengayaan" | "semua";

const CORE_SKILLS = new Set<string>([
  // Perkalian tahap 1 (faktor 2 dan 3) dan bangun/pecahan/pola/data kelas 2 masuk jalur inti.
  "MTH-I03", "MTH-I05", "MTH-SG-P2-03", "MTH-SG-P2-05", "MTH-I04",
  // Silabus Singapura P2 (Okt 2025): bilangan sampai 1000, bersusun 3 digit, dan membandingkan pecahan.
  "MTH-SG-P2-01", "MTH-SG-P2-02", "MTH-SG-P2-04",
  // Legacy Grade 2 skills retained so existing history never loses its identity.
  "MTH-01", "MTH-02", "MTH-03", "MTH-04", "MTH-06",
  "MTH-08", "MTH-09", "MTH-10", "MTH-11", "MTH-12",
  "MTH-ADD-01", "MTH-ADD-02", "MTH-ADD-03", "MTH-SUB-01", "MTH-SUB-02",
  "MTH-ALG-01", "MTH-WPR-01",
  "MTH-NUM-01", "MTH-NUM-02", "MTH-NUM-03", "MTH-NUM-04", "MTH-NUM-05",
  "MTH-NUM-06", "MTH-NUM-07", "MTH-NUM-08", "MTH-NUM-09", "MTH-NUM-10",
  "MTH-PAT-01", "MTH-PAT-02",
  "MTH-FRA-01", "MTH-FRA-02",
  "MTH-GEO-01", "MTH-GEO-02", "MTH-GEO-03", "MTH-GEO-04",
  "MTH-MEA-01", "MTH-MEA-02", "MTH-MEA-03", "MTH-MEA-04",
  "MTH-DAT-01", "MTH-DAT-02", "MTH-DAT-03",
  // Yudhistira Grade 2 English lessons: core pathway, not unclassified.
  "ENG-PH-01", "ENG-U1-01", "ENG-U1-02", "ENG-U2-01", "ENG-U3-01",
  "ENG-S1-U01-01", "ENG-S1-U01-02", "ENG-S1-U02-01", "ENG-S1-U02-02",
  "ENG-S1-U03-01", "ENG-S1-U03-02", "ENG-S1-U04-01", "ENG-S1-U04-02",
  "ENG-S1-U05-01", "ENG-S1-U05-02", "ENG-S2-U06-01", "ENG-S2-U06-02",
  "ENG-S2-U07-01", "ENG-S2-U07-02", "ENG-S2-U08-01", "ENG-S2-U08-02",
  "ENG-S2-U09-01", "ENG-S2-U09-02", "ENG-S2-U10-01", "ENG-S2-U10-02",
  ...Array.from({ length: 8 }, (_, i) => `IND-${i + 1}`),
  ...Array.from({ length: 4 }, (_, i) => `PPK-${i + 1}`),
  // IPAS Grade 2 units are explicitly registered as enrichment in the curriculum database.
  ...Array.from({ length: 6 }, (_, i) => `SBD-0${i + 1}`),
]);

const ENRICHMENT_SKILLS = new Set<string>([
  // IPAS Grade 2 units are registered as enrichment in curriculum_unit_content.
  ...Array.from({ length: 6 }, (_, i) => `IPAS-0${i + 1}`),
  "MTH-05", "MTH-07", "MTH-13",
  "MTH-I01", "MTH-I02", "MTH-I04",
  // Uang rupiah (silabus P2: uang dalam mata uang) masuk inti.
  "ENG-I01", "ENG-I02", "ENG-I03",
  "ENG-PHO-01", "ENG-PHO-02", "ENG-PHO-03", "ENG-PHO-04", "ENG-PHO-05", "ENG-PHO-06",
  "ENG-CAM-S2-LIS", "ENG-CAM-S2-SPK", "ENG-CAM-S2-READ", "ENG-CAM-S2-WRITE", "ENG-CAM-S2-USE",
]);

export function getCurriculumBand(skillId: string | null | undefined): CurriculumBand {
  const id = String(skillId ?? "").trim().toUpperCase();
  if (!id) return "belum-diklasifikasi";
  if (CORE_SKILLS.has(id)) return "inti";
  if (ENRICHMENT_SKILLS.has(id)) return "pengayaan";
  if (id.startsWith("CUSTOM-")) return "tambahan";
  return "belum-diklasifikasi";
}

/** Legacy "buku" links become the strict Grade 2 core path. */
export function normalizeCurriculumPath(value: string | null | undefined): CurriculumPath {
  const path = String(value ?? "").trim().toLowerCase();
  if (["pengayaan", "jembatan", "bridge", "enrichment"].includes(path)) return "pengayaan";
  if (["semua", "all", "gabungan"].includes(path)) return "semua";
  return "inti";
}

export function isSkillAllowedForPath(skillId: string | null | undefined, requestedPath: string | null | undefined): boolean {
  const path = normalizeCurriculumPath(requestedPath);
  if (path === "semua") return true;
  const band = getCurriculumBand(skillId);
  return path === "inti" ? band === "inti" : band === "pengayaan";
}

/**
 * A small legacy-bank quality guard. Earlier generated questions sometimes carried
 * bridge-level number ranges under a core skill ID; they must not appear in a core
 * or mixed session until they are reviewed and assigned to the correct skill.
 */
// Perkalian: tabel 2, 3 (tahap 1), lalu 4, 5, dan 10 (tahap 2). Faktor lain tidak masuk jalur inti.
const MULTIPLICATION_SKILLS = new Set<string>(["MTH-I03", "MTH-SG-P2-03"]);
const MULTIPLICATION_ALLOWED_FACTORS = new Set<string>(["2", "3", "4", "5", "10"]);

function isWithinMultiplicationStageOne(skillId: string, prompt: string, answer: string): boolean {
  const products = [...(prompt + " " + answer).matchAll(/(\d+)\s*[×x]\s*(\d+)/g)];
  for (const match of products) {
    const [, left, right] = match;
    const factor = MULTIPLICATION_ALLOWED_FACTORS.has(left) ? left : right;
    if (!MULTIPLICATION_ALLOWED_FACTORS.has(factor)) return false;
    if (Number(left) > 10 || Number(right) > 10) return false;
  }
  const numbers = (prompt + " " + answer).match(/\d+/g) ?? [];
  if (MULTIPLICATION_SKILLS.has(skillId)) {
    return numbers.every((value) => Number(value) <= 100);
  }
  return true;
}

export function isQuestionWithinRegisteredCoreScope(question: {
  skill_id?: string | null;
  subject?: string | null;
  prompt?: string | null;
  answer?: string | null;
}): boolean {
  if (question.subject !== "Matematika") return true;
  const id = String(question.skill_id ?? "");
  if (MULTIPLICATION_SKILLS.has(id)) {
    return isWithinMultiplicationStageOne(id, String(question.prompt ?? ""), String(question.answer ?? ""));
  }
  const maximum = ["MTH-01", "MTH-02", "MTH-03"].includes(id)
    ? 50
    : ["MTH-04", "MTH-06"].includes(id)
      ? 20
      : null;
  if (maximum === null) return true;
  const numbers = (String(question.prompt ?? "") + " " + String(question.answer ?? "")).match(/\d+/g) ?? [];
  return numbers.every((value) => Number(value) <= maximum);
}

export function isQuestionAllowedForPath(
  question: { skill_id?: string | null; subject?: string | null; prompt?: string | null; answer?: string | null },
  requestedPath: string | null | undefined,
): boolean {
  return isQuestionWithinRegisteredCoreScope(question) &&
    isSkillAllowedForPath(question.skill_id, requestedPath);
}

export function curriculumPathForSkill(skillId: string | null | undefined): CurriculumPath {
  const band = getCurriculumBand(skillId);
  if (band === "inti") return "inti";
  if (band === "pengayaan") return "pengayaan";
  return "semua";
}

export function curriculumBandLabel(skillId: string | null | undefined): string {
  const band = getCurriculumBand(skillId);
  if (band === "inti") return "Materi inti kelas 2";
  if (band === "pengayaan") return "Pengayaan / jembatan kelas 3";
  if (band === "tambahan") return "Materi tambahan keluarga";
  return "Belum diklasifikasikan";
}
