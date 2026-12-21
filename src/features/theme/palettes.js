/**
 * The app's two colour themes. `themeCss.js` turns these into the CSS variables
 * (`--pk-*`) the whole app reads; run `npm run themes` after a change.
 *
 * Roles:
 *  bg / surface / raised / sunken : page, cards, menus, wells
 *  ink / ink2 / ink3              : primary, secondary and muted text
 *  accent / onAccent              : buttons, links, selection and the text on them
 *  gold                           : star ratings
 *  blue green purple orange teal red warn : statuses and charts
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
    // Paper and ink: a warm off-white page, cards a shade lighter, a deep ink-teal accent.
    bg: "#f6f4ee", surface: "#fffdf8", raised: "#ffffff", sunken: "#eeebe3",
    ink: "#1f1c17", ink2: "#4a453c", ink3: "#6b6458",
    line: "#e4dfd3",
    accent: "#1d5c57", onAccent: "#fbfaf6",
    gold: "#8a5a12",
    ...ON_LIGHT,
    focus: "#1d5c57",
  },
  {
    id: "dark",
    name: "Dark",
    mode: "dark",
    // Reading lamp: warm graphite rather than blue-black, the same teal lifted for the dark.
    bg: "#171614", surface: "#1f1d1a", raised: "#272521", sunken: "#12110f",
    ink: "#ede8de", ink2: "#d0c9bc", ink3: "#a59d8f",
    line: "#302d28",
    accent: "#7fc4b8", onAccent: "#10201d",
    gold: "#e7b85e",
    ...ON_DARK,
    focus: "#7fc4b8",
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
