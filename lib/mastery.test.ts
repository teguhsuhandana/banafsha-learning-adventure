import { describe, expect, it } from "vitest";
import { computeMastery, type ResultRow } from "./mastery";

function rowsForDates(dates: string[]): ResultRow[] {
  return dates.map((created_at, index) => ({
    student_id: "student-1",
    student_name: "Learner",
    subject: "Matematika",
    skill_id: "MTH-01",
    question_id: "q-" + index,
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
