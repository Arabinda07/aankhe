import { WifiHigh } from "@phosphor-icons/react/dist/csr/WifiHigh";
import { WifiSlash } from "@phosphor-icons/react/dist/csr/WifiSlash";
import { useEffect, useState } from "react";

export function ConnectionStatus() {
  const [isOnline, setIsOnline] = useState<boolean | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;

    const update = () => {
      setIsOnline(navigator.onLine);
      clearTimeout(timer);
      if (navigator.onLine) timer = setTimeout(() => setIsOnline(null), 5000);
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

  return (
    <div role="status" className="reader-gutter">
      {isOnline !== null && (
        <p className="reading-column type-caption flex items-center gap-2 py-2 text-parichay-muted">
          {isOnline ? (
            <WifiHigh size={18} aria-hidden="true" />
          ) : (
            <WifiSlash size={18} className="shrink-0" aria-hidden="true" />
          )}
          {isOnline ? "You’re back online." : "You’re offline. You can still edit and save your intro."}
        </p>
      )}
    </div>
  );
}
