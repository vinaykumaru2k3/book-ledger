/** Theme registry and the pure helpers around choosing one. */
import { DEFAULT_THEME, LEGACY_MODES, PALETTES, SYSTEM_CHOICES, SYSTEM_THEME } from "./palettes.js";

export { DEFAULT_THEME, SYSTEM_THEME };
export const THEME_STORAGE_KEY = "pustaka:theme";

/** The themes on offer and the browser chrome colour for each. */
export const THEMES = PALETTES.map((p) => ({ id: p.id, name: p.name, mode: p.mode, themeColor: p.bg }));

export const isThemeChoice = (id) => id === SYSTEM_THEME || THEMES.some((t) => t.id === id);

/** A stored choice in today's terms: old theme ids become the mode they were drawn in; junk becomes null. */
export function normaliseChoice(id) {
  if (isThemeChoice(id)) return id;
  return Object.hasOwn(LEGACY_MODES, id ?? "") ? LEGACY_MODES[id] : null;
}

/** The concrete theme id for a stored choice ("system" follows the device). */
export function resolveTheme(choice, systemDark) {
  if (choice === SYSTEM_THEME) return systemDark ? SYSTEM_CHOICES.dark : SYSTEM_CHOICES.light;
  return normaliseChoice(choice) ?? DEFAULT_THEME;
}

export function readStoredTheme() {
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    return normaliseChoice(value);
  } catch {
    return null;
  }
}

export function writeStoredTheme(choice) {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, choice);
  } catch {
    /* private mode or blocked storage: the choice just will not persist locally */
  }
}
