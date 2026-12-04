import { describe, it, expect } from "vitest";
import { computeNoteStats } from "../src/stats";

describe("computeNoteStats", () => {
  it("returns 0 words and 0 readingMinutes for empty text", () => {
    expect(computeNoteStats("")).toEqual({ wordCount: 0, readingMinutes: 0 });
    expect(computeNoteStats("   \n\t  ")).toEqual({ wordCount: 0, readingMinutes: 0 });
  });

  it("counts words and rounds readingMinutes up to at least 1", () => {
    expect(computeNoteStats("Hello deployment world")).toEqual({
      wordCount: 3,
      readingMinutes: 1,
    });
  });

  it("calculates readingMinutes at 200 words per minute", () => {
    const words = Array.from({ length: 401 }, (_, i) => `word${i}`).join(" ");
    expect(computeNoteStats(words)).toEqual({
      wordCount: 401,
      readingMinutes: 3,
    });
  });
});
