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
  mode: ModeId;
  onExportJson: () => string;
  onImportJson: (rawJson: string) => { ok: boolean; mode?: ModeId; error?: string };
}

export function DraftBackupControls({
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
      setStatusMessage("Private draft saved to your device.");
    } catch {
      setErrorMessage("Could not save the draft file.");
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
        setErrorMessage(result.error || "Could not restore this draft file.");
      }
    };
    reader.onerror = () => {
      setErrorMessage("Could not read the selected file.");
    };
    reader.readAsText(file);
  };

  return (
    <div className="rounded-md border border-parichay-border bg-parichay-surface p-4 sm:px-5 sm:py-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="type-ui-label text-parichay-heading">Private local backup</p>
          <p className="type-caption text-parichay-muted">
            Save a local file to keep included, private, and omitted answers on your device without an account.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleSavePrivateFile}
            className="type-ui-label inline-flex min-h-11 items-center gap-2 rounded-sm border border-parichay-border bg-parichay-control px-3.5 py-2 text-parichay-text transition-colors hover:bg-parichay-control-hover whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-parichay-focus focus-visible:ring-offset-2"
          >
            <DownloadSimple size={18} weight="light" />
            <span>Save private file</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="type-ui-label inline-flex min-h-11 items-center gap-2 rounded-sm border border-parichay-border bg-parichay-control px-3.5 py-2 text-parichay-text transition-colors hover:bg-parichay-control-hover whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-parichay-focus focus-visible:ring-offset-2"
          >
            <UploadSimple size={18} weight="light" />
            <span>Restore from file</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="sr-only"
            aria-label="Restore private draft file"
          />
        </div>
      </div>

      {statusMessage && (
        <p role="status" className="type-caption mt-3 flex items-center gap-1.5 text-parichay-accent">
          <Check size={16} weight="light" />
          <span>{statusMessage}</span>
        </p>
      )}

      {errorMessage && (
        <p role="alert" className="type-caption mt-3 flex items-center gap-1.5 text-parichay-danger">
          <WarningCircle size={16} weight="fill" />
          <span>{errorMessage}</span>
        </p>
      )}
    </div>
  );
}
