import { WifiHigh } from "@phosphor-icons/react/dist/csr/WifiHigh";
import { WifiSlash } from "@phosphor-icons/react/dist/csr/WifiSlash";
import { useEffect, useState } from "react";
import { cn } from "../lib/utils";

export function ConnectionStatus() {
  const [isOnline, setIsOnline] = useState<boolean | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;

    const update = () => {
      setIsOnline(navigator.onLine);
      clearTimeout(timer);
      timer = setTimeout(() => setIsOnline(null), 5000);
    };

    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    if (!navigator.onLine) update();

    return () => {
      clearTimeout(timer);
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  if (isOnline === null) return null;

  return (
    <div
      className="pointer-events-none fixed motion-safe:transition-[opacity,translate] starting:-translate-y-4 starting:opacity-0 left-0 right-0 top-16 z-[100] flex justify-center p-4 sm:top-4"
    >
      <div
        role="status"
        aria-live="polite"
        className={cn(
          "flex items-center gap-3 rounded-md border px-4 py-3 shadow-sm",
          isOnline
            ? "border-parichay-border bg-parichay-surface text-parichay-text"
            : "border-parichay-accent bg-parichay-accent-soft text-parichay-accent-text"
        )}
      >
        {isOnline ? (
          <WifiHigh size={20} weight="light" className="text-parichay-accent" />
        ) : (
          <WifiSlash size={20} weight="light" className="text-parichay-accent" />
        )}
        <p className="type-caption font-medium">
          {isOnline
            ? "You’re back online."
            : "You’re offline. You can still edit, copy a link, and save your intro."}
        </p>
      </div>
    </div>
  );
}
