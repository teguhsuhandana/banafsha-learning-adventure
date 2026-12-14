export const SUBJECT_ICON_PATHS = {
  matematika: "/subjects/matematika.webp",
  "bahasa-indonesia": "/subjects/bahasa-indonesia.webp",
  "bahasa-inggris": "/subjects/bahasa-inggris.webp",
  ipas: "/subjects/ipas.webp",
  "pendidikan-pancasila": "/subjects/pendidikan-pancasila.webp",
  "seni-budaya": "/subjects/seni-budaya.webp",
} as const;

export function getSubjectIconPath(subject: string | null | undefined): string | null {
  const key = String(subject ?? "").toLocaleLowerCase("id-ID").replace(/[^a-z0-9]/g, "");

  if (key === "matematika" || key === "math") return SUBJECT_ICON_PATHS.matematika;
  if (key === "bahasaindonesia" || key === "bindo") return SUBJECT_ICON_PATHS["bahasa-indonesia"];
  if (key === "english" || key === "bahasainggris" || key === "binggris") return SUBJECT_ICON_PATHS["bahasa-inggris"];
  if (key === "ipas" || key === "sains") return SUBJECT_ICON_PATHS.ipas;
  if (key === "pendidikanpancasila" || key === "pancasila" || key === "ppkn") return SUBJECT_ICON_PATHS["pendidikan-pancasila"];
  if (key === "senibudaya" || key === "senidanbudaya" || key === "seniseni") return SUBJECT_ICON_PATHS["seni-budaya"];

  return null;
}
