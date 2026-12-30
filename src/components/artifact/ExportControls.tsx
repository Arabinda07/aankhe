/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FileImage } from "@phosphor-icons/react/dist/csr/FileImage";
import { FilePdf } from "@phosphor-icons/react/dist/csr/FilePdf";
import { Printer } from "@phosphor-icons/react/dist/csr/Printer";
import { WarningCircle } from "@phosphor-icons/react/dist/csr/WarningCircle";
import { SoftButton } from "../SoftButton";
import type { ManualViewMode } from "../../lib/visibilityPolicy";

function focusError(node: HTMLParagraphElement | null) {
  node?.focus();
}

interface ExportControlsProps {
  isExporting: boolean;
  exportError: "image" | "PDF" | null;
  savingPDF: boolean;
  onExportPDF: () => void;
  viewMode: ManualViewMode;
  onExportImage: () => void;
  onPrint: () => void;
}

export function ExportControls({
  isExporting,
  savingPDF,
  onExportPDF,
  exportError,
  viewMode,
  onExportImage,
  onPrint,
}: ExportControlsProps) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <SoftButton size="sm"
          variant={viewMode === "private" ? "primary" : "secondary"}
          onClick={onExportImage}
          disabled={isExporting || savingPDF}
        >
          <FileImage size={20} aria-hidden="true" />
          {/* Reserve the label width so a second click cannot land on Print. */}
          <span className="grid place-items-center">
            <span className={isExporting ? "invisible col-start-1 row-start-1" : undefined}>
              {viewMode === "private" ? "Save private image" : "Save image"}
            </span>
            {isExporting && <span className="col-start-1 row-start-1">Exporting...</span>}
          </span>
        </SoftButton>
        <SoftButton size="sm"
          variant="secondary"
          onClick={onPrint}
        >
          <Printer size={20} aria-hidden="true" />
          {viewMode === "private" ? "Print private copy" : "Print"}
        </SoftButton>
        <SoftButton size="sm" variant="secondary" onClick={onExportPDF}
          disabled={isExporting || savingPDF} aria-busy={savingPDF}>
          <FilePdf size={20} aria-hidden="true" />
          <span className="grid place-items-center">
            <span className={savingPDF ? "invisible col-start-1 row-start-1" : undefined}>
              {viewMode === "private" ? "Download private PDF" : "Download PDF"}
            </span>
            {savingPDF && <span className="col-start-1 row-start-1">Preparing...</span>}
          </span>
        </SoftButton>
      </div>
      {exportError && (
        <p role="alert" tabIndex={-1} ref={focusError} className="type-caption flex items-center gap-1.5 text-parichay-danger">
          <WarningCircle size={16} weight="fill" aria-hidden="true" />
          Couldn’t save the {exportError}. Try again or use Print.
        </p>
      )}
    </>
  );
}
