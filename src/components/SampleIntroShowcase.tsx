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
const sampleChoice = "type-ui-label inline-flex min-h-11 max-w-full items-center gap-2 text-left text-parichay-muted hover:text-parichay-text aria-pressed:font-semibold aria-pressed:text-parichay-accent aria-pressed:before:size-1.5 aria-pressed:before:shrink-0 aria-pressed:before:border aria-pressed:before:bg-current focus-visible:outline-2 focus-visible:outline-offset-2";

const SAMPLE_MODES: Array<{ id: ModeId; label: string; context: string }> = [
  { id: "me", label: "Someone close", context: "For a friend, partner or family member." },
  { id: "work", label: "Work", context: "For someone you work with, like a teammate or client." },
  { id: "talk", label: "Hard conversation", context: "For something you’d like to say before you talk." },
  { id: "us", label: "Two of us", context: "For things you’d like to agree on together." },
];

export function SampleIntroShowcase() {
  const [selectedMode, setSelectedMode] = useState<ModeId>("me");
  const [viewMode, setViewMode] = useState<ManualViewMode>("included");

  const sampleState = SAMPLE_STATES_BY_MODE[selectedMode];
  const composed = useMemo(
    () => composeManual(sampleState, { viewMode }),
    [sampleState, viewMode]
  );

  const activeModeMeta = SAMPLE_MODES.find((item) => item.id === selectedMode) || SAMPLE_MODES[0];

  return (
    <section
      aria-labelledby="sample-intro-heading"
      className="space-y-6"
    >
      <div className="space-y-2">
        <h2 id="sample-intro-heading" className="type-serif-title-page text-parichay-heading">
          See what someone else would read.
        </h2>
        <p className="type-body text-parichay-muted">
          Switch to the private view to see what the writer kept for themselves.
        </p>
      </div>

      <div className="space-y-3">
        <p className="type-meta text-parichay-muted">Choose a sample scenario</p>
        <div className="flex flex-wrap gap-x-5" role="group" aria-label="Sample scenario">
          {SAMPLE_MODES.map((modeItem) => {
            const active = selectedMode === modeItem.id;
            return (
              <button
                key={modeItem.id}
                type="button"
                onClick={() => setSelectedMode(modeItem.id)}
                aria-pressed={active}
                className={sampleChoice}
              >
                {modeItem.label}
              </button>
            );
          })}
        </div>
        <p className="type-caption text-parichay-muted">{activeModeMeta.context}</p>
      </div>

      <div className="space-y-3">
        <p className="type-meta text-parichay-muted">Compare visibility views</p>
        <div className="flex flex-wrap gap-x-5" role="group" aria-label="Sample visibility view">
          <button
            type="button"
            onClick={() => setViewMode("included")}
            aria-pressed={viewMode === "included"}
            className={sampleChoice}
          >
            <Eye size={18} aria-hidden="true" />
            <span>Shared view ({composed.shareableCount})</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("private")}
            aria-pressed={viewMode === "private"}
            className={sampleChoice}
          >
            <LockKey size={18} aria-hidden="true" />
            <span>Private view ({composed.shareableCount + composed.privateCount})</span>
          </button>
        </div>
        <p className="type-caption text-parichay-muted">
          A lock marks a private answer. Omitted answers stay out of both views.
        </p>
      </div>

      <ManualPreview manual={composed} />
    </section>
  );
}
