/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/vanillajs" />

let registrationScheduled = false;

export function scheduleServiceWorkerRegistration(onUpdate: (refresh: () => void) => void) {
  if (registrationScheduled || !import.meta.env.PROD || !("serviceWorker" in navigator)) return;
  registrationScheduled = true;

  afterAppReady(() => {
    afterWindowLoad(() => {
      scheduleIdleTask(() => {
        const onRegisterError = (error: unknown) => console.error("SW registration error", error);
        void import("virtual:pwa-register").then(({ registerSW }) => {
          let accepted = false;
          const update = registerSW({
            immediate: true,
            onRegisterError,
            onNeedRefresh: () => onUpdate(() => {
              accepted = true;
              void update();
            }),
            onNeedReload: () => {
              // An update accepted in another tab must not discard this draft.
              if (accepted) window.location.reload();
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
