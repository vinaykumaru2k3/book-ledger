// @vitest-environment jsdom
import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const saveThemePref = vi.fn(() => Promise.resolve());
vi.mock("../../services/preferences", () => ({
  loadThemePref: vi.fn(() => Promise.resolve("oxblood")),
  saveThemePref: (...args) => saveThemePref(...args),
}));
vi.mock("../../app/AppContext", () => ({ useAuth: () => ({ user: { uid: "u1" } }) }));

import { LanguageProvider } from "../../shared/i18n/LanguageContext";
import ThemePicker from "./ThemePicker";
import { ThemeProvider } from "./ThemeContext";

function setup() {
  return render(
    <LanguageProvider>
      <ThemeProvider>
        <ThemePicker />
      </ThemeProvider>
    </LanguageProvider>,
  );
}

describe("ThemePicker", () => {
  afterEach(cleanup);
  beforeEach(() => {
    saveThemePref.mockClear();
    window.localStorage.clear();
    delete document.documentElement.dataset.theme;
  });

  it("offers light, dark and system", () => {
    setup();
    const options = screen.getAllByRole("radio").map((r) => r.getAttribute("aria-label"));
    expect(options).toEqual(["Light", "Dark", "System"]);
  });

  it("maps an old theme saved on the account to its mode", async () => {
    setup();
    await vi.waitFor(() => expect(document.documentElement.dataset.theme).toBe("dark"));
    expect(window.localStorage.getItem("pustaka:theme")).toBe("dark");
  });

  it("saves the choice on click", async () => {
    setup();
    await vi.waitFor(() => expect(document.documentElement.dataset.theme).toBe("dark"));
    fireEvent.click(screen.getByRole("radio", { name: "Light" }));
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(saveThemePref).toHaveBeenCalledWith("u1", "light");
  });
});
