import { describe, expect, it } from "vitest";

import { AUTO_KINDS } from "./auto-questions";
import { MATERI } from "./materi-map";
import { SCOPES } from "./assessment-prompt";

const CATALOG_SKILL_IDS = [
  "MTH-01", "MTH-02", "MTH-03", "MTH-04", "MTH-05", "MTH-06", "MTH-07",
  "MTH-08", "MTH-09", "MTH-10", "MTH-11", "MTH-12", "MTH-13",
  "ENG-U1-01", "ENG-U1-02", "ENG-U2-01", "ENG-U3-01", "ENG-PH-01",
  "IND-1", "IND-2", "IND-3", "IND-4", "IND-5", "IND-6", "IND-7", "IND-8",
  "PPK-1", "PPK-2", "PPK-3", "PPK-4",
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

  it("uses only registered deterministic question templates", () => {
    const available = new Set(AUTO_KINDS.map((kind) => kind.id));
    const referenced = Object.values(MATERI).flatMap((info) => info.autos);
    for (const kindId of referenced) expect(available.has(kindId)).toBe(true);
  });
});
