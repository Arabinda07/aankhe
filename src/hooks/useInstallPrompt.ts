import { useSyncExternalStore } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const displayMode = window.matchMedia?.("(display-mode: standalone)");
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
  (/macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const listeners = new Set<() => void>();
let pending: BeforeInstallPromptEvent | null = null;
let installed = false;

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

function notifyAll() {
  listeners.forEach((notify) => notify());
}

// Capture the browser's one-shot event before the lazy install sheet mounts.
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installed = false;
  pending = event as BeforeInstallPromptEvent;
  notifyAll();
});
window.addEventListener("appinstalled", () => {
  installed = true;
  pending = null;
  notifyAll();
});
displayMode?.addEventListener?.("change", notifyAll);

function getStatus() {
  if (installed || displayMode?.matches || (navigator as Navigator & { standalone?: boolean }).standalone) {
    return "installed";
  }
  if (pending) return "native-ready";
  return isIOS ? "ios" : "fallback";
}

async function prompt() {
  const event = pending;
  if (!event) return false;
  pending = null;
  notifyAll();
  try {
    await event.prompt();
    await event.userChoice;
    return true;
  } catch {
    // Show manual installation instructions if the browser withdrew its prompt.
    return false;
  }
}

export function useInstallPrompt() {
  const status = useSyncExternalStore(subscribe, getStatus);
  return { status, canPrompt: status === "native-ready", isStandalone: status === "installed", prompt };
}
