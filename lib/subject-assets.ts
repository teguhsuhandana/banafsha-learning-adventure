export const SUBJECT_ICON_PATHS = {
  matematika: "/subjects/matematika.webp",
  "bahasa-indonesia": "/subjects/bahasa-indonesia.webp",
  "bahasa-inggris": "/subjects/bahasa-inggris.webp",
  ipas: "/subjects/ipas.webp",
  "pendidikan-pancasila": "/subjects/pendidikan-pancasila.webp",
  "seni-budaya": "/subjects/seni-budaya.webp",
} as const;

/**
 * Resolve database labels and common curriculum variants to the same original
 * subject artwork. Unknown/custom subjects return null and use a neutral icon.
 */
export function getSubjectIconPath(subject: string | null | undefined): string | null {
  const normalized = String(subject ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("id-ID");
  const key = normalized.replace(/[^a-z0-9]/g, "");

  if (["matematika", "mathematics", "math"].some((alias) => key.includes(alias))) {
    return SUBJECT_ICON_PATHS.matematika;
  }
  if (["bahasaindonesia", "bindo", "indonesian"].some((alias) => key.includes(alias))) {
    return SUBJECT_ICON_PATHS["bahasa-indonesia"];
  }
  if (["bahasainggris", "binggris", "english"].some((alias) => key.includes(alias))) {
    return SUBJECT_ICON_PATHS["bahasa-inggris"];
  }
  if (["ipas", "sains", "science", "ilmupengetahuanalamsosial"].some((alias) => key.includes(alias))) {
    return SUBJECT_ICON_PATHS.ipas;
  }
  if (["pendidikanpancasila", "pancasila", "ppkn", "pkn"].some((alias) => key.includes(alias))) {
    return SUBJECT_ICON_PATHS["pendidikan-pancasila"];
  }
  if (["senibudaya", "senidanbudaya", "sbdp"].some((alias) => key.includes(alias))) {
    return SUBJECT_ICON_PATHS["seni-budaya"];
  }

  return null;
}
