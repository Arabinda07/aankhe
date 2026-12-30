/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { type ReactNode, useState } from "react";
import { CaretDown } from "@phosphor-icons/react/dist/csr/CaretDown";
import type { ManualWorkspace } from "../../lib/manualWorkspace";
import type { ManualViewMode } from "../../lib/visibilityPolicy";
import { toggleExcludedSection, type ArtifactStudioPolicy } from "../../lib/artifactStudioPolicy";
import { choiceClassName, indicatorClassName } from "../inputs/shared";
import { SoftButton } from "../SoftButton";
import { AnswerReview } from "./AnswerReview";
import { DraftBackupControls } from "../DraftBackupControls";

export function PreviewModeToggle({
  viewMode,
  onViewModeChange,
}: {
  viewMode: ManualViewMode;
  onViewModeChange: (viewMode: ManualViewMode) => void;
}) {
  return (
    <div>
      <div role="radiogroup" aria-label="Preview mode" className="flex flex-wrap gap-x-6">
        {(["included", "private"] as const).map(value => (
          <label key={value} className="type-ui-label flex min-h-11 cursor-pointer items-center gap-2 has-[:checked]:text-parichay-accent">
            <input type="radio" name="preview-mode" className={indicatorClassName}
              checked={viewMode === value} onChange={() => onViewModeChange(value)} />
            {value === "included" ? "Shared view" : "Private view"}
          </label>
        ))}
      </div>
      <p className="type-caption text-parichay-muted" role="status">
        {viewMode === "included"
          ? "Only included answers appear here. Switching views keeps your export format."
          : "A lock marks private answers. Switching views keeps your export format."}
      </p>
    </div>
  );
}

export function Disclosure({ label, detail, children, id, disabled }: { disabled?: boolean; label: string; detail?: string; children: ReactNode; id?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={open && !disabled ? "basis-full" : undefined}>
      <h2>
        <button type="button" id={id} disabled={disabled} aria-expanded={open && !disabled} onClick={() => setOpen(!open)}
          className="type-ui-label flex min-h-11 max-w-full items-center gap-2 py-2 text-left hover:text-parichay-accent disabled:text-parichay-muted">
          <span className="flex flex-wrap gap-x-2">
            {label}
            {detail && <span className="type-caption text-parichay-muted">{detail}</span>}
          </span>
          <CaretDown size={16} aria-hidden="true" className={open ? "shrink-0 rotate-180" : "shrink-0"} />
        </button>
      </h2>
      {open && !disabled && <div className="pb-5 pt-2">{children}</div>}
    </div>
  );
}

export function VisibilityControls({ workspace, policy, onContinue }: { workspace: ManualWorkspace; policy: ArtifactStudioPolicy; onContinue: () => void }) {
  const { manual, formatOptions, toneOptions, isSectionExcluded } = policy;
  const { config, excludedSections } = workspace;
  const format = formatOptions.find(option => option.id === manual.artifactFormat)!;
  const selected = config.sections.filter(section => !isSectionExcluded(section.id));
  const { included, privateCount, omitted } = policy.reviewCounts;

  return (
    <div className="review-layout">
      <div className="space-y-4">
        <div role="radiogroup" aria-label="Share format">
          {formatOptions.map(option => (
            <label key={option.id} className={choiceClassName}>
              <input className={indicatorClassName + " mt-0.5 self-start"} type="radio" name="format"
                checked={format.id === option.id} onChange={() => workspace.updateArtifactFormat(option.id)} />
              <span>{option.label}<span className="type-caption mt-1 block text-parichay-muted">{option.description}</span></span>
            </label>
          ))}
        </div>

        <div role="status" aria-label="Sharing summary" aria-atomic="true" className="space-y-2">
          <h2 className="sr-only">{format.label}</h2>
          <p className="type-ui-label flex flex-wrap gap-x-4 gap-y-1 tabular-nums">
            <span>{included} included</span>
            <span className="text-parichay-private">{privateCount} private</span>
            <span className="text-parichay-muted">{omitted} omitted</span>
          </p>
          <p className="type-caption text-parichay-muted">
            {policy.exportMode === "private"
              ? "Keep this file on your device. It includes private answers from selected sections. No link will be created."
              : "Only included answers appear in links and public files."}
          </p>
          {!manual.sections.length ? (
            <p className="type-body text-parichay-sandal">
              {manual.answeredCount === 0
                ? "There are no answers yet. Go back to your answers to add one."
                : "This version is empty. Select a section with answers or change which answers you include."}
            </p>
          ) : policy.exportMode === "included" && !policy.sharedUrl && (
            <p className="type-caption text-parichay-sandal">This version is too long for a link. Choose fewer sections or save an image or PDF.</p>
          )}
        </div>

        {manual.sections.length > 0 && (
          <SoftButton forward onClick={onContinue}>
            {policy.exportMode === "private" ? "Save private copy" : "Continue to share or save"}
          </SoftButton>
        )}
      </div>
      <div>
        <Disclosure id="answer-review-trigger" label="Review individual answers" detail={String(manual.answeredCount)}>
          <AnswerReview workspace={workspace} />
        </Disclosure>
        <Disclosure label="Sections" detail={selected.length + " of " + config.sections.length}>
          {config.sections.map(section => (
            <label key={section.id} className={choiceClassName}>
              <input type="checkbox" className={indicatorClassName} checked={!isSectionExcluded(section.id)}
                onChange={() => workspace.updateExcludedSections(toggleExcludedSection(excludedSections, section.id))} />
              {section.title}
            </label>
          ))}
        </Disclosure>
        <Disclosure label="Writing tone" detail={toneOptions.find(tone => tone.id === manual.tone)?.label}>
          <div role="radiogroup" aria-label="Writing tone">
            {toneOptions.map(tone => (
              <label key={tone.id} className={choiceClassName}>
                <input type="radio" name="tone" className={indicatorClassName}
                  checked={tone.id === manual.tone} onChange={() => workspace.updateTone(tone.id)} />
                {tone.label}
              </label>
            ))}
          </div>
        </Disclosure>
        {workspace.exportDraftJson && workspace.importDraftJson && (
          <Disclosure label="Draft backup">
            <DraftBackupControls compact mode={workspace.mode}
              onExportJson={workspace.exportDraftJson} onImportJson={workspace.importDraftJson} />
          </Disclosure>
        )}
      </div>
    </div>
  );
}
