export type CurriculumBand = "inti" | "pengayaan" | "tambahan" | "belum-diklasifikasi";
export type CurriculumPath = "inti" | "pengayaan" | "semua";

const CORE_SKILLS = new Set<string>([
  "MTH-01", "MTH-02", "MTH-03", "MTH-04", "MTH-06",
  "MTH-08", "MTH-09", "MTH-10", "MTH-11", "MTH-12",
  "ENG-PH-01", "ENG-U1-01", "ENG-U1-02", "ENG-U2-01", "ENG-U3-01",
  ...Array.from({ length: 8 }, (_, i) => `IND-${i + 1}`),
  ...Array.from({ length: 4 }, (_, i) => `PPK-${i + 1}`),
  ...Array.from({ length: 6 }, (_, i) => `IPAS-0${i + 1}`),
  ...Array.from({ length: 6 }, (_, i) => `SBD-0${i + 1}`),
]);

const ENRICHMENT_SKILLS = new Set<string>([
  "MTH-05", "MTH-07", "MTH-13",
  "MTH-I01", "MTH-I02", "MTH-I03", "MTH-I04", "MTH-I05",
  "ENG-I01", "ENG-I02", "ENG-I03",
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
