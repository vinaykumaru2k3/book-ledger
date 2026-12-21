// @vitest-environment jsdom
import React from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { normalizeBook } from "../../domain/book";

const state = { books: [] };
const updateBook = vi.fn(() => Promise.resolve(true));
vi.mock("../../app/AppContext", () => ({
  useBooks: () => ({ books: state.books, updateBook }),
  useUi: () => ({ openDetails: vi.fn() }),
}));

import { LanguageProvider } from "../../shared/i18n/LanguageContext";
import HomePage from "./HomePage";

const renderHome = () =>
  render(
    <LanguageProvider>
      <HomePage />
    </LanguageProvider>,
  );

const reading = normalizeBook({ id: "r1", title: "Middlemarch", author: "George Eliot", status: "reading", pages: 300, currentPage: 120 });
const pageInput = () => screen.getByRole("spinbutton", { name: /Middlemarch/ });

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  state.books = [reading];
});
afterEach(cleanup);

describe("reading now", () => {
  it("shows books being read with their page", () => {
    renderHome();
    expect(pageInput().value).toBe("120");
  });

  it("saves a new page on Enter", () => {
    renderHome();
    fireEvent.change(pageInput(), { target: { value: "150" } });
    fireEvent.keyDown(pageInput(), { key: "Enter" });
    expect(updateBook).toHaveBeenCalledWith("r1", { currentPage: 150 });
  });

  it("ignores empty and non-numeric input", () => {
    renderHome();
    fireEvent.change(pageInput(), { target: { value: "" } });
    fireEvent.blur(pageInput());
    fireEvent.change(pageInput(), { target: { value: "120" } });
    fireEvent.blur(pageInput());
    expect(updateBook).not.toHaveBeenCalled();
  });

  it("a page past the end saves as finished", () => {
    renderHome();
    fireEvent.change(pageInput(), { target: { value: "400" } });
    fireEvent.keyDown(pageInput(), { key: "Enter" });
    const expected = normalizeBook({ ...reading, currentPage: 400 }, { previous: reading });
    expect(expected).toMatchObject({ currentPage: 300, status: "done" });
    expect(updateBook).toHaveBeenCalledWith("r1", { currentPage: 300, status: "done" });
  });

  it("Finished button marks the book done", () => {
    renderHome();
    fireEvent.click(screen.getByRole("button", { name: "Mark Middlemarch finished" }));
    expect(updateBook).toHaveBeenCalledWith("r1", { status: "done" });
  });

  it("shows up-next when nothing is being read", () => {
    state.books = ["A", "B", "C", "D"].map((title, i) => normalizeBook({ id: `w${i}`, title, author: "X", status: "want" }));
    renderHome();
    expect(screen.getAllByRole("button", { name: /^Start reading/ })).toHaveLength(3);
    fireEvent.click(screen.getByRole("button", { name: "Start reading A" }));
    expect(updateBook).toHaveBeenCalledWith("w0", { status: "reading" });
  });
});

describe("this year", () => {
  it("this year counts finished books", () => {
    const now = new Date().toISOString();
    state.books = [
      normalizeBook({ id: "d1", title: "One", author: "A", status: "done", pages: 100, finishedAt: now }),
      normalizeBook({ id: "d2", title: "Two", author: "B", status: "done", pages: 200, finishedAt: now }),
    ];
    renderHome();
    const stat = screen.getByText("Books finished").closest("div");
    expect(within(stat).getByText("2")).toBeTruthy();
  });
});
