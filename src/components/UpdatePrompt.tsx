import { useEffect, useState } from "react";
import { DownloadSimple } from "@phosphor-icons/react/dist/csr/DownloadSimple";
import { scheduleServiceWorkerRegistration } from "../lib/serviceWorkerRegistration";

export function UpdatePrompt() {
  const [refresh, setRefresh] = useState<(() => void) | null>(null);

  useEffect(() => {
    scheduleServiceWorkerRegistration((update) => setRefresh(() => update));
  }, []);

  if (!refresh) return null;

  return (
    <div
      role="status"
      className="fixed motion-safe:transition-[opacity,translate] starting:translate-y-4 starting:opacity-0 bottom-24 left-4 right-4 z-[100] mx-auto max-w-sm rounded-lg border border-parichay-border bg-parichay-surface p-4 shadow-[0_4px_24px_-4px_rgba(0,0,0,0.1)] sm:bottom-6 sm:left-auto sm:right-6"
    >
      <div className="flex gap-3">
        <div className="mt-1 shrink-0 text-parichay-accent">
          <DownloadSimple size={24} weight="light" />
        </div>
        <div className="space-y-3">
          <div>
            <p className="type-ui-label text-parichay-heading">Update available</p>
            <p className="type-caption text-parichay-muted">
              A fresh version of Parichay is ready. Refresh when you’re done.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={refresh}
              className="type-ui-label flex min-h-11 items-center justify-center rounded-md bg-parichay-accent px-4 text-parichay-on-accent transition-colors hover:bg-parichay-accent-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-parichay-focus focus-visible:ring-offset-2"
            >
              Refresh
            </button>
            <button
              type="button"
              onClick={() => setRefresh(null)}
              className="type-ui-label flex min-h-11 items-center justify-center rounded-md border border-parichay-border bg-parichay-surface-soft px-4 text-parichay-text transition-colors hover:bg-parichay-control-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-parichay-focus focus-visible:ring-offset-2"
            >
              Later
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
