// @vitest-environment jsdom
import React from "react";
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import LoadingPanel from "./LoadingPanel";
import LoadingScreen from "./LoadingScreen";

describe.each([
  ["LoadingScreen", LoadingScreen],
  ["LoadingPanel", LoadingPanel],
])("%s", (_name, Loader) => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("shows only a muted label, after a 300ms delay", () => {
    const { container } = render(<Loader label="Loading" />);
    expect(screen.queryByText("Loading")).toBeNull();
    act(() => vi.advanceTimersByTime(300));
    expect(screen.getByText("Loading")).toBeTruthy();
    expect(container.querySelector("svg, .pk-bookloader")).toBeNull();
  });
});
