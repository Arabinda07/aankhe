import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { MANUAL_PATH_PREFIX } from "../lib/routes";
import { SoftButton } from "./SoftButton";
import { scheduleServiceWorkerRegistration } from "../lib/serviceWorkerRegistration";

export function UpdatePrompt() {
  const inManual = useLocation().pathname.startsWith(MANUAL_PATH_PREFIX);
  const [refresh, setRefresh] = useState<(() => void) | null>(null);

  useEffect(() => {
    scheduleServiceWorkerRegistration((update) => setRefresh(() => update));
  }, []);

  if (!refresh) return null;

  return (
    <div className="reader-gutter py-4">
      <div className="reading-column space-y-2">
        <p role="status" className="type-caption">
          <strong>Update available.</strong>{" "}
          {inManual
            ? "Download a backup to keep your draft. You can update after you leave this intro."
            : "Refresh this tab to use the latest version of Parichay."}
        </p>
        <div className="flex flex-wrap gap-2">
          {!inManual && <SoftButton size="sm" onClick={refresh}>Refresh</SoftButton>}
          <SoftButton size="sm" variant="secondary" onClick={() => setRefresh(null)}>Later</SoftButton>
        </div>
      </div>
    </div>
  );
}
