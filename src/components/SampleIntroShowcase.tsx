/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useState } from "react";
import { ArrowRight } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { Eye } from "@phosphor-icons/react/dist/csr/Eye";
import { LockKey } from "@phosphor-icons/react/dist/csr/LockKey";
import type { ModeId, OnboardingContext } from "../lib/schemaTypes";
import type { ManualViewMode } from "../lib/visibilityPolicy";
import { SAMPLE_STATES_BY_MODE } from "../lib/sampleState";
import { composeManual } from "../lib/manualComposer";
import { ManualPreview } from "./ManualPreview";
import { SoftButton } from "./SoftButton";
import { cn } from "../lib/utils";

interface SampleIntroShowcaseProps {
  onStart: (mode: ModeId, onboarding?: OnboardingContext) => void;
  onManualIntentPreload: () => void;
}

const SAMPLE_MODES: Array<{ id: ModeId; label: string; context: string }> = [
  { id: "me", label: "Someone close", context: "For a partner, close friend, or someone who wants fewer wrong guesses." },
  { id: "work", label: "Work", context: "For a manager, teammate, or collaborator who needs the useful version." },
  { id: "talk", label: "Hard conversation", context: "For a calm note before a conversation you do not want to fumble." },
  { id: "us", label: "Two of us", context: "For two people trying to stop explaining the same thing twice." },
];

export function SampleIntroShowcase({
  onStart,
  onManualIntentPreload,
}: SampleIntroShowcaseProps) {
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
      className="mx-auto max-w-7xl border-t border-parichay-border/60 px-6 py-16 md:py-24"
    >
      <div className="grid gap-10 lg:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)] lg:items-start lg:gap-14">
        <div className="space-y-8 lg:sticky lg:top-28">
          <div className="space-y-4">
            <p className="type-eyebrow text-parichay-sandal">Sample intro</p>
            <h2 id="sample-intro-heading" className="type-serif-title-page text-parichay-heading">
              See what leaves the page—and what stays with you.
            </h2>
            <p className="type-body text-parichay-muted">
              Write the real answer first, then mark each answer Share, Private, or Hide. Toggle the sample below to see how the same draft separates what someone else reads from what stays private in your browser.
            </p>
          </div>

          <div className="space-y-3">
            <p className="type-meta text-parichay-muted">Choose a sample scenario</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Sample scenario">
              {SAMPLE_MODES.map((modeItem) => {
                const active = selectedMode === modeItem.id;
                return (
                  <button
                    key={modeItem.id}
                    type="button"
                    onClick={() => setSelectedMode(modeItem.id)}
                    aria-pressed={active}
                    className={cn(
                      "type-ui-label min-h-11 rounded-sm px-3.5 py-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-parichay-focus focus-visible:ring-offset-2",
                      active
                        ? "bg-parichay-accent text-parichay-on-accent"
                        : "border border-parichay-border bg-parichay-surface text-parichay-text hover:bg-parichay-control-hover"
                    )}
                  >
                    {modeItem.label}
                  </button>
                );
              })}
            </div>
            <p className="type-caption text-parichay-muted">{activeModeMeta.context}</p>
          </div>

          <div className="space-y-3 rounded-md border border-parichay-border bg-parichay-surface p-5">
            <p className="type-meta text-parichay-muted">Compare visibility views</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" role="group" aria-label="Sample visibility view">
              <button
                type="button"
                onClick={() => setViewMode("included")}
                aria-pressed={viewMode === "included"}
                className={cn(
                  "type-ui-label flex min-h-11 items-center justify-center gap-2 rounded-sm px-3 py-2 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-parichay-focus focus-visible:ring-offset-2",
                  viewMode === "included"
                    ? "bg-parichay-control-selected text-parichay-heading ring-1 ring-inset ring-parichay-border-strong"
                    : "text-parichay-muted hover:bg-parichay-control-hover hover:text-parichay-text"
                )}
              >
                <Eye size={18} weight="light" />
                <span>What they read ({composed.shareableCount})</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("private")}
                aria-pressed={viewMode === "private"}
                className={cn(
                  "type-ui-label flex min-h-11 items-center justify-center gap-2 rounded-sm px-3 py-2 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-parichay-focus focus-visible:ring-offset-2",
                  viewMode === "private"
                    ? "bg-parichay-control-selected text-parichay-heading ring-1 ring-inset ring-parichay-border-strong"
                    : "text-parichay-muted hover:bg-parichay-control-hover hover:text-parichay-text"
                )}
              >
                <LockKey size={18} weight="light" />
                <span>Private copy ({composed.shareableCount + composed.privateCount})</span>
              </button>
            </div>
            <p className="type-caption text-parichay-muted">
              {viewMode === "included"
                ? `Showing ${composed.shareableCount} included answers. ${composed.privateCount} private and ${composed.hiddenCount} omitted answers never enter shared links.`
                : `Showing your private reference copy, including ${composed.privateCount} local-only answers marked with a lock. ${composed.hiddenCount} omitted answer stays left out.`}
            </p>
          </div>

          <div className="pt-1">
            <SoftButton
              size="md"
              onClick={() => {
                onManualIntentPreload();
                onStart(selectedMode, sampleState.onboarding);
              }}
              onFocus={onManualIntentPreload}
              onPointerEnter={onManualIntentPreload}
              onTouchStart={onManualIntentPreload}
              icon={<ArrowRight size={16} />}
            >
              Start a {activeModeMeta.label.toLowerCase()} intro
            </SoftButton>
          </div>
        </div>

        <div className="min-w-0 overflow-hidden rounded-bezel-outer bg-parichay-surface-preview p-3 md:p-5">
          <div className="mx-auto w-full overflow-hidden rounded-bezel-inner border border-parichay-paper-border bg-parichay-paper">
            <ManualPreview
              manual={composed}
              mode={selectedMode}
              className="max-h-[72dvh] border-none shadow-none"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
