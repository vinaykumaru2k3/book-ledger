/**
 * The app's two colour themes. `themeCss.js` turns these into the CSS variables
 * (`--pk-*`) the whole app reads; run `npm run themes` after a change.
 *
 * Roles:
 *  bg / surface / raised / sunken : page, cards, menus, wells
 *  ink / ink2 / ink3              : primary, secondary and muted text
 *  accent / onAccent              : buttons, links, selection and the text on them
 *  gold / gilt                    : star ratings (on the page and on panels)
 *  blue green purple orange teal red warn : statuses and charts
 *  night / night2 / night3 / cream: panels and the text on them (kept plain: the surface colours)
 *
 * Every text colour passes WCAG AA (4.5:1), which `themes.test.js` enforces.
 */

const ON_LIGHT = { blue: "#1d4ed8", green: "#15803d", purple: "#7e22ce", orange: "#c2410c", teal: "#0f766e", red: "#b91c1c", warn: "#92400e" };
const ON_DARK = { blue: "#93c5fd", green: "#86efac", purple: "#d8b4fe", orange: "#fdba74", teal: "#5eead4", red: "#fca5a5", warn: "#fcd34d" };

export const PALETTES = [
  {
    id: "light",
    name: "Light",
    mode: "light",
    bg: "#fafaf9", surface: "#ffffff", raised: "#ffffff", sunken: "#f5f5f4",
    ink: "#1c1917", ink2: "#44403c", ink3: "#6b6560",
    line: "#e7e5e4",
    accent: "#2563eb", onAccent: "#ffffff",
    gold: "#92400e", gilt: "#2563eb",
    ...ON_LIGHT,
    focus: "#2563eb",
    night: "#ffffff", night2: "#fafaf9", night3: "#f5f5f4", cream: "#1c1917",
  },
  {
    id: "dark",
    name: "Dark",
    mode: "dark",
    bg: "#121212", surface: "#1c1c1c", raised: "#242424", sunken: "#0d0d0d",
    ink: "#ececec", ink2: "#d4d4d4", ink3: "#a3a3a3",
    line: "#2e2e2e",
    accent: "#60a5fa", onAccent: "#121212",
    gold: "#fcd34d", gilt: "#60a5fa",
    ...ON_DARK,
    focus: "#60a5fa",
    night: "#1c1c1c", night2: "#121212", night3: "#242424", cream: "#ececec",
  },
];

export const DEFAULT_THEME = "light";
export const SYSTEM_THEME = "system";
/** What "System" resolves to when the device prefers light or dark. */
export const SYSTEM_CHOICES = { light: "light", dark: "dark" };

/** Themes from earlier versions, mapped to the mode they were drawn in. */
export const LEGACY_MODES = {
  pustaka: "light",
  champagne: "light",
  bordeaux: "light",
  "royal-sapphire": "light",
  noir: "dark",
  "emerald-night": "dark",
  "midnight-sapphire": "dark",
  "royal-amethyst": "dark",
  oxblood: "dark",
};
