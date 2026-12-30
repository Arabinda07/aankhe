/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useState } from "react";
import { Eye } from "@phosphor-icons/react/dist/csr/Eye";
import { LockKey } from "@phosphor-icons/react/dist/csr/LockKey";
import type { ModeId } from "../lib/schemaTypes";
import type { ManualViewMode } from "../lib/visibilityPolicy";
import { SAMPLE_STATES_BY_MODE } from "../lib/sampleState";
import { composeManual } from "../lib/manualComposer";
import { ManualPreview } from "./ManualPreview";
import { CaretDown } from "@phosphor-icons/react/dist/csr/CaretDown";

const sampleChoice = "inline-flex min-h-11 items-center gap-2 text-parichay-muted hover:text-parichay-text aria-pressed:text-parichay-accent aria-pressed:font-semibold before:size-1.5 before:rounded-full before:border before:invisible aria-pressed:before:visible aria-pressed:before:bg-current";

export function SampleIntroShowcase() {
  const [mode, setMode] = useState<ModeId>("me");
  const [viewMode, setViewMode] = useState<ManualViewMode>("included");
  const composed = useMemo(
    () => composeManual(SAMPLE_STATES_BY_MODE[mode], { viewMode }),
    [mode, viewMode]
  );

  return (
    <>
      <label className="relative flex max-w-full items-center">
        <select aria-label="Sample for" value={mode} onChange={event => setMode(event.target.value as ModeId)}
          className="min-h-11 max-w-full appearance-none pr-6 font-medium">
          <option value="work">Work</option>
          <option value="me">Someone close</option>
          <option value="talk">Hard conversation</option>
          <option value="us">Two of us</option>
        </select>
        <CaretDown size={16} aria-hidden="true" className="pointer-events-none absolute right-0" />
      </label>
      <div className="flex flex-wrap gap-x-4" role="group" aria-label="Sample visibility view">
        <button type="button" onClick={() => setViewMode("included")} aria-pressed={viewMode === "included"} className={sampleChoice}>
          <Eye size={18} aria-hidden="true" />
          Shared ({composed.shareableCount})
        </button>
        <button type="button" onClick={() => setViewMode("private")} aria-pressed={viewMode === "private"} className={sampleChoice}>
          <LockKey size={18} aria-hidden="true" />
          Private ({composed.shareableCount + composed.privateCount})
        </button>
      </div>
      <ManualPreview manual={composed} titleLevel={1} />
    </>
  );
}
