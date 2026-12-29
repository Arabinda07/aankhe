/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FileImage } from "@phosphor-icons/react/dist/csr/FileImage";
import { Printer } from "@phosphor-icons/react/dist/csr/Printer";
import { WarningCircle } from "@phosphor-icons/react/dist/csr/WarningCircle";
import { SoftButton } from "../SoftButton";
import type { ManualViewMode } from "../../lib/visibilityPolicy";

function focusError(node: HTMLParagraphElement | null) {
  node?.focus();
}

interface ExportControlsProps {
  isExporting: boolean;
  exportError?: boolean;
  viewMode: ManualViewMode;
  onExportImage: () => void;
  onPrint: () => void;
}

export function ExportControls({
  isExporting,
  exportError,
  viewMode,
  onExportImage,
  onPrint,
}: ExportControlsProps) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))] gap-2">
        <SoftButton size="sm" className="px-2"
          variant={viewMode === "private" ? "primary" : "secondary"}
          onClick={onExportImage}
          disabled={isExporting}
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
        <SoftButton size="sm" className="px-2"
          variant="secondary"
          onClick={onPrint}
        >
          <Printer size={20} aria-hidden="true" />
          {viewMode === "private" ? "Print private copy" : "Print or save PDF"}
        </SoftButton>
      </div>
      {exportError && (
        <p role="alert" tabIndex={-1} ref={focusError} className="type-caption flex items-center gap-1.5 text-parichay-danger">
          <WarningCircle size={16} weight="fill" aria-hidden="true" />
          Couldn’t save the image. Try again or use Print to save a PDF.
        </p>
      )}
    </div>
  );
}
