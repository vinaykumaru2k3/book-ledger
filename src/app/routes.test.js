import { describe, expect, it } from "vitest";
import { DESTINATIONS } from "./nav";
import { buildPath, isValidView, legacyRedirect, parseLocation } from "./routes";

describe("parseLocation", () => {
  it("home is the default view", () => {
    expect(parseLocation("/")).toMatchObject({ view: "home", valid: true });
  });

  it("library lives at /library", () => {
    expect(buildPath("all")).toBe("/library");
    expect(parseLocation("/library")).toMatchObject({ view: "all", valid: true });
    expect(parseLocation("/library/reading")).toMatchObject({ view: "reading", valid: true });
    expect(parseLocation("/library/shelf%3AClassics")).toMatchObject({ view: "shelf:Classics", valid: true });
  });

  it("keeps old single-segment library URLs working", () => {
    expect(parseLocation("/reading")).toMatchObject({ view: "reading", valid: true });
    expect(parseLocation("/shelf%3AClassics")).toMatchObject({ view: "shelf:Classics", valid: true });
  });

  it("sends old page URLs to their new home", () => {
    expect(parseLocation("/topbooks")).toMatchObject({ view: "discover", valid: true });
    expect(parseLocation("/analytics")).toMatchObject({ view: "home", valid: true });
    expect(parseLocation("/maps/abc/graph")).toMatchObject({ view: "home", valid: true });
  });

  it("falls back to home for unknown or malformed paths", () => {
    expect(parseLocation("/nope")).toMatchObject({ view: "home", valid: false });
    expect(parseLocation("/library/reading/extra")).toMatchObject({ view: "home", valid: false });
    expect(parseLocation("/library/discover")).toMatchObject({ view: "home", valid: false });
    expect(parseLocation("/%E0%A4%A")).toMatchObject({ view: "home", valid: false });
    expect(parseLocation("/library/shelf%3A")).toMatchObject({ view: "home", valid: false });
  });

  it("ignores trailing and duplicate slashes", () => {
    expect(parseLocation("/library/reading/").view).toBe("reading");
    expect(parseLocation("//discover").view).toBe("discover");
  });
});

describe("buildPath", () => {
  it("is the inverse of parseLocation for every view", () => {
    ["home", "discover", "all", "want", "reading", "done", "favorites", "shelf:Sci-Fi", "shelf:ಕನ್ನಡ"].forEach((view) => {
      expect(parseLocation(buildPath(view)).view).toBe(view);
    });
    expect(buildPath("home")).toBe("/");
    expect(buildPath("reading")).toBe("/library/reading");
  });
});

describe("legacyRedirect", () => {
  it("old pages redirect", () => {
    ["galaxy", "maps", "analytics", "recommendations", "shelves", "kannada"].forEach((view) => expect(legacyRedirect(view)).toBe("home"));
    expect(legacyRedirect("topbooks")).toBe("discover");
    expect(legacyRedirect("all")).toBeNull();
  });
});

describe("views", () => {
  it("recognises the app's views and rejects others", () => {
    ["home", "discover", "all", "favorites", "shelf:A"].forEach((view) => expect(isValidView(view)).toBe(true));
    ["analytics", "topbooks", "dev", "shelf:"].forEach((view) => expect(isValidView(view)).toBe(false));
  });

  it("three destinations", () => {
    expect(DESTINATIONS.map((d) => d.id)).toEqual(["home", "all", "discover"]);
  });
});
