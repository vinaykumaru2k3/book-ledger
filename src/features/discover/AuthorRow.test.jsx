// @vitest-environment jsdom
import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const state = { books: [] };
const quickAdd = vi.fn();
const searchOpenLibrary = vi.fn();
vi.mock("../../app/AppContext", () => ({
  useBooks: () => ({ books: state.books }),
  useModal: () => ({ quickAdd }),
  useUi: () => ({ openDetails: vi.fn() }),
}));
vi.mock("../../services/bookApi", async (importOriginal) => ({
  ...(await importOriginal()),
  searchOpenLibrary: (...args) => searchOpenLibrary(...args),
}));

import { LanguageProvider } from "../../shared/i18n/LanguageContext";
import AuthorRow from "./AuthorRow";

const renderRow = () =>
  render(
    <LanguageProvider>
      <AuthorRow />
    </LanguageProvider>,
  );

beforeEach(() => {
  vi.clearAllMocks();
  state.books = [];
});
afterEach(cleanup);

describe("AuthorRow", () => {
  it("explains itself when there are no loved authors yet", () => {
    renderRow();
    expect(screen.getByText(/Rate a few books 4★ or higher/)).toBeTruthy();
    expect(searchOpenLibrary).not.toHaveBeenCalled();
  });

  it("shows other books by a loved author, minus the ones you own", async () => {
    state.books = [{ id: "b1", title: "The Left Hand of Darkness", author: "Ursula K. Le Guin", rating: 5 }];
    searchOpenLibrary.mockResolvedValue([
      { key: "/works/1", title: "The Left Hand of Darkness", author_name: ["Ursula K. Le Guin"] },
      { key: "/works/2", title: "The Dispossessed", author_name: ["Ursula K. Le Guin"] },
      { key: "/works/3", title: "Summary of The Dispossessed", author_name: ["Ursula K. Le Guin"] },
    ]);
    renderRow();
    expect(await screen.findByText("The Dispossessed")).toBeTruthy();
    expect(searchOpenLibrary).toHaveBeenCalledWith(expect.objectContaining({ q: 'author:"Ursula K. Le Guin"' }), 8);
    expect(screen.getByRole("heading", { name: "Ursula K. Le Guin" })).toBeTruthy();
    expect(screen.queryByText("The Left Hand of Darkness")).toBeNull();
    expect(screen.queryByText("Summary of The Dispossessed")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Add The Dispossessed to Want to read" }));
    expect(quickAdd).toHaveBeenCalledWith(expect.objectContaining({ title: "The Dispossessed" }));
  });
});
