import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PALETTES } from "./palettes";
import { buildThemesCss, contrastChecks } from "./themeCss";
import { THEMES, isThemeChoice, normaliseChoice, resolveTheme } from "./themes";

describe("palettes", () => {
  it.each(PALETTES.map((p) => [p.id, p]))("%s passes every contrast check", (_id, palette) => {
    const failing = contrastChecks(palette).filter((c) => c.ratio < c.min);
    expect(failing.map((c) => `${c.label} ${c.ratio.toFixed(2)}`)).toEqual([]);
  });

  it("has unique ids, both light and dark themes", () => {
    expect(new Set(PALETTES.map((p) => p.id)).size).toBe(PALETTES.length);
    expect(PALETTES.some((p) => p.mode === "light")).toBe(true);
    expect(PALETTES.some((p) => p.mode === "dark")).toBe(true);
  });

  it("keeps src/styles/themes.css in sync (run `npm run themes`)", () => {
    // Line endings ignored: a Windows checkout (core.autocrlf) turns them into CRLF.
    const written = readFileSync(new URL("../../styles/themes.css", import.meta.url), "utf8").replace(/\r\n/g, "\n");
    expect(written).toBe(buildThemesCss());
  });
});

describe("resolveTheme", () => {
  it("returns a known theme as is", () => {
    expect(resolveTheme("dark", false)).toBe("dark");
  });
  it("old theme ids resolve by mode", () => {
    expect(resolveTheme("noir", false)).toBe("dark");
    expect(resolveTheme("champagne", true)).toBe("light");
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
    expect(THEMES.map((t) => t.id)).toEqual(["light", "dark"]);
  });
  it("falls back to light for unknown values", () => {
    expect(resolveTheme("nope", true)).toBe("light");
  });
  it("turns a saved old theme into its new choice", () => {
    expect(normaliseChoice("oxblood")).toBe("dark");
    expect(normaliseChoice("pustaka")).toBe("light");
    expect(normaliseChoice("system")).toBe("system");
    expect(normaliseChoice("nope")).toBeNull();
  });
  it("validates choices", () => {
    expect(isThemeChoice("system")).toBe(true);
    expect(isThemeChoice(THEMES[0].id)).toBe(true);
    expect(isThemeChoice("nope")).toBe(false);
    expect(isThemeChoice(null)).toBe(false);
  });
});
