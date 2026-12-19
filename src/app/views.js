/**
 * Registry of the app's pages. To add a page: create the feature component,
 * add it here, and add its nav entry in `nav.js`.
 *
 * Headings come from the translation dictionary under `view.<id>.kicker` and
 * `view.<id>.title`. Views that are *not* listed here are "home" (the home
 * page) and the library lists ("all", a status, "favorites", "shelf:<name>").
 */
import { lazy } from "react";
import { shelfFromRoute } from "../domain/library";

// Heavy pages load on demand so the first screen stays small.
export const PAGES = {
  discover: { Component: lazy(() => import("../features/discover/DiscoverPage")), bare: true },
};

/** What to show for a view: the page component (if any) and its heading keys. */
export function describeRoute(view) {
  const page = PAGES[view] || null;
  if (page) return { page, kickerKey: `view.${view}.kicker`, titleKey: `view.${view}.title`, isLibrary: false };
  if (view === "home") return { page: null, kickerKey: "view.home.kicker", titleKey: "view.home.title", isLibrary: false, isHome: true };

  const shelf = shelfFromRoute(view);
  return {
    page: null,
    kickerKey: shelf !== null ? "view.shelf.kicker" : "view.all.kicker",
    titleKey: shelf !== null ? "view.shelf.title" : "view.all.title",
    titleVars: shelf !== null ? { name: shelf } : undefined,
    isLibrary: true,
  };
}
