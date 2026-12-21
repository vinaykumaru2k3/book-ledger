import { describe, expect, it } from "vitest";
import { normalizeBook } from "../../domain/book";
import { normalizeTitle } from "../../services/bookApi";
import { alreadyOwned, isNotTheBook, titleKey } from "./catalogueMatch";

const book = (fields) => normalizeBook({ status: "done", ...fields });

describe("alreadyOwned", () => {
  it("is forgiving about '&', subtitles and co-authors", () => {
    const books = [book({ title: "Pride & Prejudice", author: "Jane Austen" })];
    expect(alreadyOwned(books, { title: "Pride and Prejudice: Annotated", author: "Jane Austen, Someone Else" })).toBe(true);
    expect(alreadyOwned(books, { title: "Emma", author: "Jane Austen" })).toBe(false);
  });
});

describe("titleKey", () => {
  it("matches the same book written with digits or words, with or without 'The'", () => {
    expect(titleKey("1984")).toBe(titleKey("Nineteen Eighty-Four"));
    expect(titleKey("Fahrenheit 451")).toBe(titleKey("Fahrenheit Four Hundred Fifty-One"));
    expect(titleKey("The Hobbit: or There and Back Again")).toBe(titleKey("Hobbit"));
  });

  it("drives ownership checks, including authors written with or without spaces between initials", () => {
    const books = [book({ title: "1984", author: "George Orwell" }), book({ title: "The Hobbit", author: "J. R. R. Tolkien" })];
    expect(alreadyOwned(books, { title: "Nineteen Eighty-Four", author: "George Orwell" })).toBe(true);
    expect(alreadyOwned(books, { title: "The Hobbit", author: "J.R.R. Tolkien" })).toBe(true);
  });
});

describe("isNotTheBook", () => {
  it("spots summaries, dictionaries and magazine issues", () => {
    expect(isNotTheBook("Summary of Atomic Habits")).toBe(true);
    expect(isNotTheBook("English Dictionary")).toBe(true);
    expect(isNotTheBook("Granta issue 21")).toBe(true);
    expect(isNotTheBook("Atomic Habits")).toBe(false);
  });
});

describe("normalizeTitle", () => {
  it("keeps letters of every script, so different Kannada titles stay different", () => {
    expect(normalizeTitle("ಕರ್ವಾಲೋ")).not.toBe("");
    expect(normalizeTitle("ಕರ್ವಾಲೋ")).not.toBe(normalizeTitle("ಪರ್ವ"));
    expect(normalizeTitle("Pride & Prejudice!")).toBe("pride and prejudice");
  });
});
