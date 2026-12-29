/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { type ChangeEvent, useEffect, useLayoutEffect, useRef, useState } from "react";
import { DownloadSimple } from "@phosphor-icons/react/dist/csr/DownloadSimple";
import { UploadSimple } from "@phosphor-icons/react/dist/csr/UploadSimple";
import { Check } from "@phosphor-icons/react/dist/csr/Check";
import { WarningCircle } from "@phosphor-icons/react/dist/csr/WarningCircle";
import type { ModeId } from "../lib/schemaTypes";

interface DraftBackupControlsProps {
  compact?: boolean;
  mode: ModeId;
  onExportJson: () => string;
  onImportJson: (rawJson: string) => { ok: boolean; mode?: ModeId; error?: string };
}

export function DraftBackupControls({
  compact,
  mode,
  onExportJson,
  onImportJson,
}: DraftBackupControlsProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // An answer may change while FileReader is still loading the backup.
  const importCurrent = useRef(onImportJson);
  useLayoutEffect(() => { importCurrent.current = onImportJson; }, [onImportJson]);
  const readerRef = useRef<FileReader | null>(null);
  useEffect(() => () => readerRef.current?.abort(), []);
  useEffect(() => {
    if (!statusMessage) return;
    const timer = window.setTimeout(() => setStatusMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [statusMessage]);

  const handleSavePrivateFile = () => {
    try {
      setErrorMessage(null);
      const jsonContent = onExportJson();
      const blob = new Blob([jsonContent], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const dateStamp = new Date().toISOString().slice(0, 10);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `parichay-${mode}-draft-${dateStamp}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setStatusMessage("Backup download started.");
    } catch {
      setErrorMessage("Couldn’t download the backup.");
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    event.target.value = "";
    readerRef.current?.abort();
    const reader = new FileReader();
    readerRef.current = reader;
    reader.onload = () => {
      const content = typeof reader.result === "string" ? reader.result : "";
      const result = importCurrent.current(content);
      if (!result.ok) {
        setStatusMessage(null);
        setErrorMessage(result.error || "Couldn’t restore this backup.");
      }
    };
    reader.onerror = () => {
      setErrorMessage("Could not read the selected file.");
    };
    reader.readAsText(file);
  };

  return (
    <div className={compact ? "" : "rounded-sm border border-parichay-border-strong bg-parichay-surface p-4 sm:px-5 sm:py-4"}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          {!compact && <p className="type-ui-label text-parichay-heading">Draft backup</p>}
          <p id="backup-warning" className="type-caption text-parichay-muted">
            This file contains the whole draft, including private and omitted answers. Keep it somewhere private.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-describedby="backup-warning"
            onClick={handleSavePrivateFile}
            className="type-ui-label inline-flex min-h-11 items-center gap-2 rounded-sm border border-parichay-border-strong bg-parichay-control px-3.5 py-2 text-parichay-text transition-colors hover:bg-parichay-control-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-parichay-focus focus-visible:ring-offset-2"
          >
            <DownloadSimple size={18} aria-hidden="true" />
            <span>Download backup</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="type-ui-label inline-flex min-h-11 items-center gap-2 rounded-sm border border-parichay-border-strong bg-parichay-control px-3.5 py-2 text-parichay-text transition-colors hover:bg-parichay-control-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-parichay-focus focus-visible:ring-offset-2"
          >
            <UploadSimple size={18} aria-hidden="true" />
            <span>Restore backup</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            hidden
            aria-label="Restore backup file"
          />
        </div>
      </div>

      {statusMessage && (
        <p role="status" className="type-caption mt-3 flex items-center gap-1.5 text-parichay-accent">
          <Check size={16} aria-hidden="true" />
          <span>{statusMessage}</span>
        </p>
      )}

      {errorMessage && (
        <p role="alert" className="type-caption mt-3 flex items-center gap-1.5 text-parichay-danger">
          <WarningCircle size={16} weight="fill" aria-hidden="true" />
          <span>{errorMessage}</span>
        </p>
      )}
    </div>
  );
}
