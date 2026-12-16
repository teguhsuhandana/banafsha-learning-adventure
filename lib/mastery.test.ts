import { describe, expect, it } from "vitest";
import { accuracyOf, computeMastery, uniqueQuestionEvidence, type ResultRow } from "./mastery";

function rowsForDates(dates: string[]): ResultRow[] {
  return dates.map((created_at) => ({
    student_id: "student-1",
    student_name: "Learner",
    subject: "Matematika",
    skill_id: "MTH-01",
    question_id: "q-" + created_at,
    is_correct: true,
    created_at,
  }));
}

describe("computeMastery recent evidence", () => {
  it("does not count old learning days toward the latest-ten mastery rule", () => {
    const rows = [
      ...rowsForDates([
        "2026-12-01T09:00:00.000Z",
        "2026-12-01T09:10:00.000Z",
      ]),
      ...rowsForDates(Array.from({ length: 10 }, (_, i) => "2026-12-02T" + String(9 + Math.floor(i / 6)).padStart(2, "0") + ":" + String((i % 6) * 5).padStart(2, "0") + ":00.000Z")),
    ];
    const mastery = computeMastery(rows, new Date("2026-12-10T00:00:00.000Z"))[0];
    expect(mastery.recentAccuracy).toBe(100);
    expect(mastery.days).toBe(2);
    expect(mastery.level).toBe("berkembang");
  });

  it("marks mastery only when the latest ten correct answers span at least two days", () => {
    const rows = rowsForDates([
      ...Array.from({ length: 5 }, (_, i) => "2026-12-01T09:" + String(i * 5).padStart(2, "0") + ":00.000Z"),
      ...Array.from({ length: 5 }, (_, i) => "2026-12-02T09:" + String(i * 5).padStart(2, "0") + ":00.000Z"),
    ]);
    const mastery = computeMastery(rows, new Date("2026-12-10T00:00:00.000Z"))[0];
    expect(mastery.recentCount).toBe(10);
    expect(mastery.level).toBe("dikuasai");
  });
});


describe("unique question evidence", () => {
  it("counts a repeated question only once, using its latest response", () => {
    const repeated: ResultRow[] = [
      { ...rowsForDates(["2026-12-01T09:00:00.000Z"])[0], question_id: "same-q", is_correct: false },
      { ...rowsForDates(["2026-12-01T09:10:00.000Z"])[0], question_id: "same-q", is_correct: true },
      ...rowsForDates([
        "2026-12-02T09:00:00.000Z",
        "2026-12-02T09:10:00.000Z",
        "2026-12-02T09:20:00.000Z",
        "2026-12-02T09:30:00.000Z",
        "2026-12-02T09:40:00.000Z",
      ]).map((row, index) => ({ ...row, question_id: `independent-${index}` })),
    ];
    expect(uniqueQuestionEvidence(repeated)).toHaveLength(6);
    expect(accuracyOf(repeated)).toBe(100);
    expect(computeMastery(repeated)[0].total).toBe(6);
  });

  it("keeps identical question IDs separate across different skills", () => {
    const rows = rowsForDates(["2026-12-01T09:00:00.000Z", "2026-12-01T09:10:00.000Z"])
      .map((row, index) => ({ ...row, question_id: "shared-id", skill_id: index ? "MTH-02" : "MTH-01" }));
    expect(uniqueQuestionEvidence(rows)).toHaveLength(2);
  });
});
