/**
 * URL <-> view mapping. Pure functions, so routing can be tested without a browser.
 *
 * A *view* is a short key the rest of the app switches on:
 *   "home"                                               /            the reading home page
 *   "all" | "want" | "reading" | "done" | "favorites"   /library[/…] library lists
 *   "shelf:<name>"                                       /library/shelf%3A<name>
 *   "discover"                                           /discover
 *
 * Old URLs keep working: one-segment library URLs ("/reading") and pages that
 * were removed ("/analytics", "/topbooks") resolve to a current view, and
 * `usePathRoute` then rewrites the address bar to that view's own path.
 */
import { STATUSES } from "../domain/status";
import { PAGES } from "./views";

export const HOME_VIEW = "home";
const LIBRARY_VIEWS = ["all", "favorites", ...Object.keys(STATUSES)];

/** Pages that no longer exist, and the view each one's URL now opens. */
const LEGACY = {
  galaxy: "home",
  maps: "home",
  analytics: "home",
  recommendations: "home",
  shelves: "home",
  kannada: "home",
  topbooks: "discover",
};

/** The view an old page's URL now opens, or null if `view` is not an old page. */
export function legacyRedirect(view) {
  return Object.hasOwn(LEGACY, view) ? LEGACY[view] : null;
}

function decode(segment) {
  try {
    return decodeURIComponent(segment);
  } catch {
    return "";
  }
}

const isLibraryView = (view) => LIBRARY_VIEWS.includes(view) || (view.startsWith("shelf:") && view.length > "shelf:".length);

export function isValidView(view) {
  return view === HOME_VIEW || isLibraryView(view) || Object.hasOwn(PAGES, view);
}

const found = (view) => ({ view, params: {}, valid: true });
const notFound = { view: HOME_VIEW, params: {}, valid: false };

/** `"/library/reading"` -> `{ view: "reading", params: {}, valid: true }` */
export function parseLocation(pathname) {
  const segments = pathname.split("/").filter(Boolean).map(decode);
  if (segments.length === 0) return found(HOME_VIEW);
  if (segments.some((s) => s === "")) return notFound;

  const [first, ...rest] = segments;
  if (first === "library") {
    if (rest.length === 0) return found("all");
    return rest.length === 1 && isLibraryView(rest[0]) ? found(rest[0]) : notFound;
  }
  const redirect = legacyRedirect(first);
  if (redirect) return found(redirect);
  if (rest.length === 0 && first !== HOME_VIEW && isValidView(first)) return found(first);
  return notFound;
}

/** Inverse of parseLocation: the URL path for a view. */
export function buildPath(view) {
  if (view === HOME_VIEW) return "/";
  if (view === "all") return "/library";
  if (isLibraryView(view)) return `/library/${encodeURIComponent(view)}`;
  return `/${encodeURIComponent(view)}`;
}
