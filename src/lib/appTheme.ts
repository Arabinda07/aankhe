export type ThemePreference = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

export const THEME_STORAGE_KEY = "parichay-theme-preference";
const LEGACY_THEME_STORAGE_KEY = "ankahe-theme-preference";

const THEME_PREFERENCES: ThemePreference[] = ["light", "dark", "system"];

export function isThemePreference(value: unknown): value is ThemePreference {
  return typeof value === "string" && THEME_PREFERENCES.includes(value as ThemePreference);
}

export function getStoredThemePreference(): ThemePreference {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (isThemePreference(stored)) return stored;

    const legacyStored = window.localStorage.getItem(LEGACY_THEME_STORAGE_KEY);
    if (isThemePreference(legacyStored)) {
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, legacyStored);
        window.localStorage.removeItem(LEGACY_THEME_STORAGE_KEY);
      } catch {
        // A readable preference still applies when storage is full.
      }
      return legacyStored;
    }

    return "system";
  } catch {
    return "system";
  }
}

export function resolveThemePreference(preference: ThemePreference): ResolvedTheme {
  if (preference !== "system") return preference;

  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function applyResolvedTheme(
  preference: ThemePreference,
  root: HTMLElement = document.documentElement
): ResolvedTheme {
  const resolved = resolveThemePreference(preference);

  root.classList.toggle("dark", resolved === "dark");
  root.dataset.themePreference = preference;
  root.dataset.themeResolved = resolved;
  const color = root.ownerDocument.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (color) color.content = getComputedStyle(root).getPropertyValue("--parichay-page").trim();

  return resolved;
}
