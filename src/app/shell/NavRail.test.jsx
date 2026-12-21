// @vitest-environment jsdom
import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LanguageProvider } from "../../shared/i18n/LanguageContext";

const openNewBook = vi.fn();
vi.mock("../AppContext", () => ({
  useBooks: () => ({ books: [{ id: "1", title: "Dune", status: "reading", currentPage: 10, pages: 100 }] }),
  useUi: () => ({ openNewBook, openDetails: vi.fn() }),
}));
vi.mock("./AccountMenu", () => ({ default: () => <div>account</div> }));

const { default: NavRail } = await import("./NavRail");

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const renderRail = (view = "discover") =>
  render(
    <LanguageProvider>
      <NavRail view={view} onNavigate={() => {}} />
    </LanguageProvider>
  );

describe("NavRail", () => {
  it("lists the three destinations and marks the current one", () => {
    renderRail("discover");
    const links = screen.getAllByRole("link").filter((a) => a.closest("ul"));
    expect(links.map((a) => a.textContent)).toEqual(["Home", "Library", "Discover"]);
    expect(screen.getByRole("link", { name: "Discover" }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("aria-current")).toBeNull();
  });

  it("has an Add book button and the account menu", () => {
    renderRail();
    fireEvent.click(screen.getByRole("button", { name: "Add Book" }));
    expect(openNewBook).toHaveBeenCalled();
    expect(screen.getByText("account")).toBeTruthy();
  });

  it("leaves reading progress and the year to Home", () => {
    renderRail();
    expect(screen.queryByText("Dune")).toBeNull();
    expect(screen.queryByRole("button", { name: /collapse|expand/i })).toBeNull();
  });
});
