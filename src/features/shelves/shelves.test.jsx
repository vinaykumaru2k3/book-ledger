// @vitest-environment jsdom
import React from "react";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { normalizeBook } from "../../domain/book";
import { shelfPath, shelfRoute } from "../../domain/library";
import { LanguageProvider } from "../../shared/i18n/LanguageContext";

const books = [
  normalizeBook({ id: "1", title: "Dune", author: "Herbert", shelves: ["Sci-Fi"] }),
  normalizeBook({ id: "2", title: "Emma", author: "Austen", shelves: ["Classics"] }),
  normalizeBook({ id: "3", title: "Persuasion", author: "Austen", shelves: ["Classics"] }),
];

const shelves = {
  uniqueShelves: ["Classics", "Sci-Fi"],
  shelfBooks: { Classics: [books[1], books[2]], "Sci-Fi": [books[0]] },
  getPreset: () => ({ color: "#123456" }),
  renameShelf: vi.fn(),
  deleteShelf: vi.fn(),
  addToShelf: vi.fn(),
};
const state = { shelves };

vi.mock("../../app/AppContext", () => ({
  useShelves: () => state.shelves,
  useBooks: () => ({ books }),
}));

const { default: ShelfActions } = await import("./ShelfActions");

const wrap = (node) => render(<LanguageProvider>{node}</LanguageProvider>);

beforeEach(() => {
  vi.clearAllMocks();
  state.shelves = shelves;
  shelves.renameShelf.mockResolvedValue(true);
  shelves.deleteShelf.mockResolvedValue(undefined);
  shelves.addToShelf.mockResolvedValue(true);
});
afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe("shelf paths", () => {
  it("builds the URL of a shelf's library view", () => {
    expect(shelfRoute("Sci-Fi")).toBe("shelf:Sci-Fi");
    expect(shelfPath("Summer Reads")).toBe("/library/shelf%3ASummer%20Reads");
    expect(shelfPath("ಕನ್ನಡ")).toBe("/library/shelf%3A" + encodeURIComponent("ಕನ್ನಡ"));
  });
});

describe("ShelfActions", () => {
  const open = (label) => {
    fireEvent.click(screen.getByRole("button", { name: "Shelf options" }));
    fireEvent.click(screen.getByRole("menuitem", { name: label }));
  };

  it("renames the shelf and reports the new name", async () => {
    const onRenamed = vi.fn();
    wrap(<ShelfActions name="Classics" onRenamed={onRenamed} onDeleted={vi.fn()} />);
    open("Rename shelf");

    const dialog = screen.getByRole("dialog", { name: "Rename shelf" });
    const input = within(dialog).getByLabelText("Shelf name");
    expect(input.value).toBe("Classics");
    fireEvent.change(input, { target: { value: "  Great Classics " } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Save" }));

    await waitFor(() => expect(onRenamed).toHaveBeenCalledWith("Great Classics"));
    expect(shelves.renameShelf).toHaveBeenCalledWith("Classics", "Great Classics");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("stays open and does not navigate when the rename is refused", async () => {
    shelves.renameShelf.mockResolvedValue(false); // e.g. name already taken
    const onRenamed = vi.fn();
    wrap(<ShelfActions name="Classics" onRenamed={onRenamed} onDeleted={vi.fn()} />);
    open("Rename shelf");
    fireEvent.change(screen.getByLabelText("Shelf name"), { target: { value: "Sci-Fi" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() => expect(shelves.renameShelf).toHaveBeenCalled());
    expect(onRenamed).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog", { name: "Rename shelf" })).toBeTruthy();
  });

  it("does nothing when the name is unchanged", () => {
    wrap(<ShelfActions name="Classics" onRenamed={vi.fn()} onDeleted={vi.fn()} />);
    open("Rename shelf");
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(shelves.renameShelf).not.toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("asks before deleting, then deletes and reports it", async () => {
    const onDeleted = vi.fn();
    wrap(<ShelfActions name="Classics" onRenamed={vi.fn()} onDeleted={onDeleted} />);
    open("Delete shelf");

    const dialog = screen.getByRole("dialog", { name: "Delete this shelf?" });
    expect(dialog.textContent).toContain("Its books stay in your library");
    expect(shelves.deleteShelf).not.toHaveBeenCalled();

    fireEvent.click(within(dialog).getByRole("button", { name: "Delete" }));
    await waitFor(() => expect(onDeleted).toHaveBeenCalled());
    expect(shelves.deleteShelf).toHaveBeenCalledWith("Classics");
  });

  it("can be cancelled", () => {
    wrap(<ShelfActions name="Classics" onRenamed={vi.fn()} onDeleted={vi.fn()} />);
    open("Delete shelf");
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(shelves.deleteShelf).not.toHaveBeenCalled();
  });
});
