/**
 * Minimal client-side router hook. The current view lives in the URL path so
 * views can be bookmarked and the back button works; unknown paths fall back
 * to home, and old URLs are rewritten to their view's current path. All the
 * parsing rules are in `routes.js`.
 *
 *   const [view, navigate, location] = usePathRoute();
 *   navigate("reading")                        // a view key
 *   navigate("/library/reading")               // or a full path
 */
import { useCallback, useEffect, useState } from "react";
import { HOME_VIEW, buildPath, isValidView, parseLocation } from "./routes";

export { isValidView as isValidRoute } from "./routes";

const readLocation = () => parseLocation(window.location.pathname);

/** Replace the address bar with the view's own path, so an old or unknown URL never stays there. */
function canonicalise(location) {
  const path = buildPath(location.view);
  if (window.location.pathname !== path) window.history.replaceState(null, "", path);
}

export function usePathRoute() {
  const [location, setLocation] = useState(readLocation);

  useEffect(() => {
    canonicalise(readLocation());
    const onPopState = () => {
      const next = readLocation();
      canonicalise(next);
      setLocation(next);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = useCallback((target) => {
    const next = target.startsWith("/") ? parseLocation(target) : { view: isValidView(target) ? target : HOME_VIEW, params: {}, valid: true };
    const path = buildPath(next.view);
    if (window.location.pathname !== path) window.history.pushState(null, "", path);
    setLocation(next);
    window.scrollTo?.(0, 0);
  }, []);

  return [location.view, navigate, location];
}
