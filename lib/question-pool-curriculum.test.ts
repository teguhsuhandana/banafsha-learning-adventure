import { describe, expect, it } from "vitest";
import { difficultyMultiplier, isBeyondBook } from "./question-pool";

describe("question pool curriculum and adaptive difficulty", () => {
  it("classifies by the registered skill path, not the numbers in a prompt", () => {
    expect(isBeyondBook({ id: "a", skill_id: "MTH-04", prompt: "18 + 2 = ?" })).toBe(false);
    expect(isBeyondBook({ id: "b", skill_id: "MTH-05", prompt: "3 + 4 = ?" })).toBe(false);
    expect(isBeyondBook({ id: "c", skill_id: "MTH-I01", prompt: "12 + 5 = ?" })).toBe(true);
  });

  it("adjusts difficulty from skill-specific performance evidence", () => {
    expect(difficultyMultiplier("Mudah", 90)).toBe(0.6);
    expect(difficultyMultiplier("HOTS", 90)).toBe(1.6);
    expect(difficultyMultiplier("Mudah", 50)).toBe(1.6);
    expect(difficultyMultiplier("HOTS", 50)).toBe(0.3);
    expect(difficultyMultiplier("HOTS", null)).toBe(1);
  });
});
