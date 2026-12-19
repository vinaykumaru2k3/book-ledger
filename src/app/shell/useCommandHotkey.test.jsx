// @vitest-environment jsdom
import { cleanup, fireEvent, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useAddHotkey } from "./useCommandHotkey";

afterEach(() => {
  cleanup();
  document.body.innerHTML = "";
});

describe("useAddHotkey", () => {
  it("n opens the add dialog", () => {
    const onAdd = vi.fn();
    renderHook(() => useAddHotkey(onAdd));
    fireEvent.keyDown(document.body, { key: "n" });
    expect(onAdd).toHaveBeenCalledTimes(1);
  });

  it("n while typing in an input does nothing", () => {
    const onAdd = vi.fn();
    renderHook(() => useAddHotkey(onAdd));
    const input = document.createElement("input");
    document.body.appendChild(input);
    fireEvent.keyDown(input, { key: "n" });
    expect(onAdd).not.toHaveBeenCalled();
  });

  it("ignores Ctrl+N and does nothing while disabled", () => {
    const onAdd = vi.fn();
    const { rerender } = renderHook(({ on }) => useAddHotkey(onAdd, on), { initialProps: { on: true } });
    fireEvent.keyDown(document.body, { key: "n", ctrlKey: true });
    rerender({ on: false });
    fireEvent.keyDown(document.body, { key: "n" });
    expect(onAdd).not.toHaveBeenCalled();
  });
});
