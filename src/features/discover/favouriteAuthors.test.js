import { describe, expect, it } from "vitest";
import { favouriteAuthors, notOwned } from "./favouriteAuthors";

describe("favouriteAuthors", () => {
  it("picks authors of loved books", () => {
    const books = [
      { author: "Ursula K. Le Guin", rating: 5 },
      { author: "Ursula K. Le Guin", rating: 4 },
      { author: "S. L. Bhyrappa", favorite: true },
      { author: "Dan Brown", rating: 2 },
    ];
    expect(favouriteAuthors(books)).toEqual(["Ursula K. Le Guin", "S. L. Bhyrappa"]);
  });

  it("respects the limit", () => {
    const books = ["A", "B", "C", "D", "E"].map((author) => ({ author, rating: 5 }));
    expect(favouriteAuthors(books, 3)).toHaveLength(3);
  });

  it("ignores blank and unknown authors", () => {
    const books = [
      { author: "", rating: 5 },
      { author: "   ", favorite: true },
      { author: "Unknown Author", rating: 5 },
      { rating: 4 },
    ];
    expect(favouriteAuthors(books)).toEqual([]);
  });

  it("merges the same author written in different cases", () => {
    const books = [
      { author: "Toni Morrison", rating: 5 },
      { author: "toni morrison", rating: 4 },
      { author: "Zadie Smith", rating: 5 },
    ];
    expect(favouriteAuthors(books)).toEqual(["Toni Morrison", "Zadie Smith"]);
  });

  it("breaks ties by the most recently finished book", () => {
    const books = [
      { author: "Old Love", rating: 5, finishedAt: "2024-01-01" },
      { author: "New Love", rating: 5, finishedAt: "2026-06-01" },
    ];
    expect(favouriteAuthors(books)).toEqual(["New Love", "Old Love"]);
  });

  it("breaks ties with numeric finishedAt timestamps, as the app stores them", () => {
    const books = [
      { author: "Old Love", rating: 5, finishedAt: Date.UTC(2024, 0, 1) },
      { author: "New Love", rating: 5, finishedAt: Date.UTC(2026, 5, 1) },
      { author: "Unfinished Love", favorite: true },
    ];
    expect(favouriteAuthors(books)).toEqual(["New Love", "Old Love", "Unfinished Love"]);
  });
});

describe("notOwned", () => {
  it("notOwned drops books already in the library", () => {
    const books = [{ title: "The Left Hand of Darkness", author: "Ursula K. Le Guin" }];
    const results = [
      { title: "Left Hand of Darkness", author: "Ursula K. Le Guin" },
      { title: "The Dispossessed", author: "Ursula K. Le Guin" },
    ];
    expect(notOwned(results, books).map((r) => r.title)).toEqual(["The Dispossessed"]);
  });
});
