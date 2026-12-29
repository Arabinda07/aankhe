import { useSyncExternalStore } from "react";
import {
  applyResolvedTheme,
  getStoredThemePreference,
  THEME_STORAGE_KEY,
  type ThemePreference,
} from "../lib/appTheme";

const listeners = new Set<() => void>();
let theme = readTheme(getStoredThemePreference());

function readTheme(preference: ThemePreference) {
  return { preference, resolvedTheme: applyResolvedTheme(preference) };
}

function syncTheme(preference: ThemePreference) {
  theme = readTheme(preference);
  listeners.forEach((notify) => notify());
}

function setPreference(preference: ThemePreference) {
  syncTheme(preference);
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, preference);
  } catch {
    // The current tab still honors the choice when storage is blocked.
  }
}

window.matchMedia?.("(prefers-color-scheme: dark)").addEventListener?.("change", () => {
  if (theme.preference === "system") syncTheme("system");
});
window.addEventListener("storage", (event) => {
  if (event.key === THEME_STORAGE_KEY || event.key === null) syncTheme(getStoredThemePreference());
});

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

export function useThemePreference() {
  return { ...useSyncExternalStore(subscribe, () => theme), setPreference };
}
