// @vitest-environment jsdom
import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { useLibraryView } from "./useLibraryView";

describe("useLibraryView", () => {
  afterEach(() => window.localStorage.clear());

  it("unknown stored layout falls back to grid", () => {
    window.localStorage.setItem("pustaka:library-layout", "shelf");
    const { result } = renderHook(() => useLibraryView([], "all"));
    expect(result.current.layout).toBe("grid");
  });

  it("keeps a stored list layout", () => {
    window.localStorage.setItem("pustaka:library-layout", "list");
    const { result } = renderHook(() => useLibraryView([], "all"));
    expect(result.current.layout).toBe("list");
  });
});
