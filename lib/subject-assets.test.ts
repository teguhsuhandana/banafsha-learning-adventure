import { describe, expect, it } from "vitest";
import { getSubjectIconPath } from "@/lib/subject-assets";

describe("getSubjectIconPath", () => {
  it("resolves canonical subject names and common curriculum variants to one artwork", () => {
    expect(getSubjectIconPath("Matematika")).toBe("/subjects/matematika.webp");
    expect(getSubjectIconPath("Matematika Kelas 2")).toBe("/subjects/matematika.webp");
    expect(getSubjectIconPath("Bahasa Indonesia")).toBe("/subjects/bahasa-indonesia.webp");
    expect(getSubjectIconPath("English")).toBe("/subjects/bahasa-inggris.webp");
    expect(getSubjectIconPath("Bahasa Inggris")).toBe("/subjects/bahasa-inggris.webp");
    expect(getSubjectIconPath("Bahasa Inggris (English)")).toBe("/subjects/bahasa-inggris.webp");
    expect(getSubjectIconPath("IPAS")).toBe("/subjects/ipas.webp");
    expect(getSubjectIconPath("Pendidikan Pancasila")).toBe("/subjects/pendidikan-pancasila.webp");
    expect(getSubjectIconPath("PPKn / Pendidikan Pancasila")).toBe("/subjects/pendidikan-pancasila.webp");
    expect(getSubjectIconPath("Seni & Budaya")).toBe("/subjects/seni-budaya.webp");
    expect(getSubjectIconPath("SBdP")).toBe("/subjects/seni-budaya.webp");
  });

  it("returns null for an unknown custom subject so the UI can use a neutral fallback", () => {
    expect(getSubjectIconPath("Astronomi")).toBeNull();
    expect(getSubjectIconPath(null)).toBeNull();
  });
});
