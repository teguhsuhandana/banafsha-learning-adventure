import { describe, expect, it } from "vitest";

import { AUTO_KINDS } from "./auto-questions";
import { MATERI } from "./materi-map";
import { SCOPES } from "./assessment-prompt";

const CATALOG_SKILL_IDS = [
  "MTH-01", "MTH-02", "MTH-03", "MTH-04", "MTH-05", "MTH-06", "MTH-07",
  "MTH-08", "MTH-09", "MTH-10", "MTH-11", "MTH-12", "MTH-13",
  "ENG-U1-01", "ENG-U1-02", "ENG-U2-01", "ENG-U3-01", "ENG-PH-01",
  "MTH-I01", "MTH-I02", "MTH-I03", "MTH-I04", "MTH-I05", "ENG-I01", "ENG-I02", "ENG-I03",
  "IND-1", "IND-2", "IND-3", "IND-4", "IND-5", "IND-6", "IND-7", "IND-8",
  "PPK-1", "PPK-2", "PPK-3", "PPK-4",
  "IPAS-01", "IPAS-02", "IPAS-03", "IPAS-04", "IPAS-05", "IPAS-06",
  "SBD-01", "SBD-02", "SBD-03", "SBD-04", "SBD-05", "SBD-06",
];

describe("Catalogue-to-question framework", () => {
  it("has a generation map for every seeded catalogue skill", () => {
    expect(Object.keys(MATERI).sort()).toEqual([...CATALOG_SKILL_IDS].sort());
  });

  it("maps every skill to curriculum scopes that exist", () => {
    const available = new Set(SCOPES.map((scope) => scope.id));
    const referenced = Object.values(MATERI).flatMap((info) => info.scopeIds);
    expect(referenced.length).toBeGreaterThan(0);
    for (const scopeId of referenced) expect(available.has(scopeId)).toBe(true);
  });

  it("includes Grade 2 foundations and Grade 3 international bridge scopes", () => {
    const ids = new Set(SCOPES.map((scope) => scope.id));
    for (const id of ["MAT-I1", "MAT-I2", "MAT-I3", "MAT-I4", "MAT-I5", "ENG-I1", "ENG-I2", "ENG-I3"]) {
      expect(ids.has(id)).toBe(true);
    }
    expect(MATERI["MTH-01"].scopeIds).toEqual(["MAT-B1"]);
    expect(MATERI["MTH-04"].scopeIds).toEqual(["MAT-B2"]);
    expect(MATERI["MTH-I01"].scopeIds).toEqual(["MAT-I1"]);
    expect(MATERI["MTH-13"].scopeIds).toEqual(["MAT-X1"]);
    expect(MATERI["ENG-U1-02"].scopeIds).toEqual(["ENG-K2-1"]);
    expect(MATERI["ENG-I02"].scopeIds).toEqual(["ENG-I2"]);
    expect(MATERI["ENG-PH-01"].scopeIds).toEqual(["ENG-PH"]);
    expect(MATERI["IPAS-01"].scopeIds).toEqual(["IPAS-1"]);
    expect(MATERI["SBD-06"].scopeIds).toEqual(["SBD-6"]);
    for (const id of ["MTH-I01", "MTH-I02", "MTH-I03", "MTH-I04", "MTH-I05", "ENG-I01", "ENG-I02", "ENG-I03"]) {
      expect(MATERI[id].beyondBook).toBe(true);
    }
  });

  it("uses only registered deterministic question templates", () => {
    const available = new Set(AUTO_KINDS.map((kind) => kind.id));
    const referenced = Object.values(MATERI).flatMap((info) => info.autos);
    for (const kindId of referenced) expect(available.has(kindId)).toBe(true);
  });
});
