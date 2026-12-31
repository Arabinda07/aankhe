/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/vanillajs" />

import { MANUAL_PATH_PREFIX } from "./routes";

let registrationScheduled = false;

export function scheduleServiceWorkerRegistration(onUpdate: (refresh: (() => void) | null) => void) {
  if (registrationScheduled || !import.meta.env.PROD || !("serviceWorker" in navigator)) return;
  registrationScheduled = true;

  afterAppReady(() => {
    afterWindowLoad(() => {
      scheduleIdleTask(() => {
        const onRegisterError = (error: unknown) => console.error("SW registration error", error);
        void import("virtual:pwa-register").then(({ registerSW }) => {
          let prompted: ServiceWorker | null = null;
          let accepted: ServiceWorker | null = null;
          const update = registerSW({
            immediate: true,
            onRegisterError,
            onNeedRefresh: async () => {
              const registration = await navigator.serviceWorker.ready;
              const worker = registration.waiting;
              if (!worker || worker === prompted || worker.state !== "installed") return;
              prompted = worker;
              // Another tab can activate or replace this worker without reloading us.
              worker.addEventListener("statechange", () => {
                if (prompted === worker) {
                  prompted = null;
                  onUpdate(null);
                }
              }, { once: true });
              onUpdate(() => {
                onUpdate(null);
                if (registration.waiting !== worker) return;
                accepted = worker;
                void update().catch(onRegisterError);
              });
            },
            onNeedReload: () => {
              // An update accepted in another tab must not discard this draft.
              if (accepted && navigator.serviceWorker.controller === accepted &&
                !window.location.pathname.startsWith(MANUAL_PATH_PREFIX)) window.location.reload();
            },
          });
        }).catch(onRegisterError);
      });
    });
  });
}

function afterAppReady(callback: () => void) {
  if (document.documentElement.dataset.appVisualReady === "true") {
    callback();
    return;
  }

  window.addEventListener("parichay:app-ready", callback, { once: true });
}

function afterWindowLoad(callback: () => void) {
  if (document.readyState === "complete") {
    callback();
    return;
  }

  window.addEventListener("load", callback, { once: true });
}

function scheduleIdleTask(callback: () => void) {
  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(callback, { timeout: 2000 });
    return;
  }

  globalThis.setTimeout(callback, 1200);
}
