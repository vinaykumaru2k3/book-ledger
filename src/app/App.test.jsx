// @vitest-environment jsdom
import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { LanguageProvider } from "../shared/i18n/LanguageContext";
import App from "./App";

vi.mock("./AppContext", () => ({
  AppProvider: ({ children }) => children,
  useAuth: () => ({
    authReady: true,
    user: null,
    authError: "",
    signInWithEmail: vi.fn(),
    signInWithGoogle: vi.fn(),
    resetPassword: vi.fn(),
  }),
}));

describe("App", () => {
  it("signed-out visitor sees the sign-in form", () => {
    render(
      <LanguageProvider>
        <App />
      </LanguageProvider>,
    );
    expect(screen.getByRole("button", { name: /access my shelf/i })).toBeTruthy();
    expect(document.querySelector(".pk-landing")).toBeNull();
  });
});
