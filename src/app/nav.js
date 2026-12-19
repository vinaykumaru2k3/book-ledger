/**
 * Where the navigation can take you. One list feeds the sidebar and the
 * command palette, so a new page is added in exactly one place (plus its
 * entry in `views.js`).
 */
import { House } from "lucide-react";
import { shelfFromRoute } from "../domain/library";
import { LibraryIcon, TopBooksIcon } from "../shared/pk/NavIcons";

export const DESTINATIONS = [
  { id: "home", labelKey: "nav.home", icon: House },
  { id: "all", labelKey: "nav.library", icon: LibraryIcon },
  { id: "discover", labelKey: "nav.discover", icon: TopBooksIcon },
];

const LIBRARY_VIEWS = new Set(["all", "want", "reading", "done", "favorites"]);

/** Is `view` shown by the destination `id`? (All library lists and shelves belong to "Library".) */
export function isActiveDestination(id, view) {
  if (id === "all") return LIBRARY_VIEWS.has(view) || shelfFromRoute(view) !== null;
  return id === view;
}
