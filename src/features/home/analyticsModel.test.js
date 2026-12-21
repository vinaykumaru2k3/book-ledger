import { describe, expect, it } from "vitest";
import { normalizeBook } from "../../domain/book";
import { ALL_TIME, computeInsights, daysToRead, goalProgress, reportYears } from "./analyticsModel";

const day = (y, m, d) => new Date(y, m, d).getTime();
const books = [
  normalizeBook({ id: "a", title: "A", author: "Ann", status: "done", pages: 300, currentPage: 300, rating: 5, startedAt: day(2025, 2, 1), finishedAt: day(2025, 2, 10), tags: ["fantasy epic"] }),
  normalizeBook({ id: "b", title: "B", author: "Ann", status: "reading", pages: 500, currentPage: 120, rating: 3, tags: ["Fantasy Epic", "history"] }),
  normalizeBook({ id: "c", title: "C", author: "Bo", status: "done", pages: 100, currentPage: 100, finishedAt: day(2024, 0, 1), tags: ["fantasy epic"] }),
  normalizeBook({ id: "d", title: "ಕರ್ವಾಲೋ", author: "Bo", status: "done", pages: 200, currentPage: 200, rating: 4, startedAt: day(2025, 5, 1), finishedAt: day(2025, 5, 3) }),
  normalizeBook({ id: "e", title: "E", status: "want", favorite: true }),
];

describe("reportYears", () => {
  it("lists years with finished books, newest first, always including this year", () => {
    expect(reportYears(books, new Date(2026, 0, 5))).toEqual([2026, 2025, 2024]);
  });
});

describe("daysToRead", () => {
  it("counts days between start and finish, and is null without both dates", () => {
    expect(daysToRead(books[0])).toBe(9);
    expect(daysToRead(books[2])).toBeNull();
  });
});

describe("computeInsights", () => {
  const year = computeInsights(books, 2025);

  it("only counts books finished in the chosen year", () => {
    expect(year.finishedCount).toBe(2);
    expect(year.pages).toBe(500);
  });

  it("places finishes by month", () => {
    expect(year.monthlyBooks[2]).toBe(1);
    expect(year.monthlyBooks[5]).toBe(1);
    expect(year.busiestMonth).toBe(2);
  });

  it("averages ratings", () => {
    expect(year.averageRating).toBe("4.5");
  });

  it("takes the median days to finish, rounded", () => {
    expect(year.medianDays).toBe(6);
    const three = [...books, normalizeBook({ id: "f", title: "F", status: "done", startedAt: day(2025, 7, 1), finishedAt: day(2025, 7, 5) })];
    expect(computeInsights(three, 2025).medianDays).toBe(4);
  });

  it("ranks authors", () => {
    expect(year.authors[0][1]).toBe(1);
  });

  it("covers everything ever finished for ALL_TIME", () => {
    const all = computeInsights(books, ALL_TIME);
    expect(all.finishedCount).toBe(3);
    expect(all.genres[0]).toEqual(["Fantasy Epic", 2]);
  });

  it("handles an empty library", () => {
    const empty = computeInsights([], 2025);
    expect(empty).toMatchObject({ finishedCount: 0, pages: 0, averageRating: "0.0", genres: [], authors: [], busiestMonth: -1, medianDays: null });
  });
});

describe("goalProgress", () => {
  it("is capped at 100 and safe for a zero goal", () => {
    expect(goalProgress(6, 12)).toBe(50);
    expect(goalProgress(20, 12)).toBe(100);
    expect(goalProgress(3, 0)).toBe(0);
  });
});
