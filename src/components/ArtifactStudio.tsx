/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { type ReactNode, type RefObject, useRef, useState, useMemo } from "react";
import type { ManualWorkspace } from "../lib/manualWorkspace";
import { ManualPreview } from "./ManualPreview";
import { useArtifactExport } from "../hooks/useArtifactExport";
import type { ManualViewMode } from "../lib/visibilityPolicy";
import {
  createArtifactStudioPolicy,
  toggleExcludedSection,
} from "../lib/artifactStudioPolicy";
import { ExportControls } from "./artifact/ExportControls";
import { ShareControls } from "./artifact/ShareControls";
import { PreviewModeToggle, VisibilityControls } from "./artifact/VisibilityControls";
import { AnswerReview } from "./artifact/AnswerReview";
import { MobileExportBar } from "./artifact/MobileExportBar";
import { DraftBackupControls } from "./DraftBackupControls";
import { cn } from "../lib/utils";
import type { ComposedManual } from "../lib/schemaTypes";
import { SoftButton } from "./SoftButton";

interface ArtifactStudioProps {
  manual: ManualWorkspace;
}

type ArtifactTab = "preview" | "review" | "send";
const defaultArtifactTab: ArtifactTab = "preview";

export function ArtifactStudio({ manual: workspace }: ArtifactStudioProps) {
  const artifactRef = useRef<HTMLDivElement>(null);
  const [previewMode, setPreviewMode] = useState<ManualViewMode>();
  const [activeTab, setActiveTab] = useState<ArtifactTab>(defaultArtifactTab);
  const [hasVisitedReview, setHasVisitedReview] = useState(false);
  const [isAnswerReviewOpen, setIsAnswerReviewOpen] = useState(false);
  const policy = useMemo(() => createArtifactStudioPolicy(workspace), [workspace]);
  const viewMode = previewMode ?? policy.exportMode;
  const preview = viewMode === policy.exportMode ? policy.manual : workspace.composeManual({ viewMode });
  const printSeparately = activeTab === "review" || (viewMode === "private" && policy.exportMode === "included");
  const urlMode = workspace.storageMode === "url";
  const {
    isExporting,
    copied,
    copiedMessage,
    failedCopy,
    exportError,
    exportAsImage,
    printManual,
    copyLink,
    copyMessage,
  } = useArtifactExport(artifactRef, workspace.mode, policy.sharedUrl, policy.exportMode);

  const toggleSection = (sectionId: string) => {
    workspace.updateExcludedSections(toggleExcludedSection(workspace.excludedSections, sectionId));
  };

  const moveToTab = (tab: ArtifactTab) => {
    if (tab === "send" && !hasVisitedReview) return;
    if (tab === "review") setHasVisitedReview(true);
    setPreviewMode(undefined);
    setActiveTab(tab);
    window.scrollTo(0, 0);
  };

  return (
    <div className="min-w-0 space-y-12 pb-24">
      <div aria-live="polite" className="sr-only">
        {copied ? "Link copied to clipboard" : ""}
        {copiedMessage && !copied ? "Message and link copied to clipboard" : ""}
        {isExporting ? "Exporting image..." : ""}
      </div>
      <div className="space-y-4 text-center md:text-left">
        <h2 className="type-serif-title-page text-parichay-heading">Your intro is ready</h2>
        <p className="type-lead text-parichay-muted">Review what people will see before you send it.</p>
      </div>

      {urlMode && workspace.hasLocalOnlyContent && (
        <p role="status" className="type-caption rounded-sm border border-parichay-sandal/25 bg-parichay-sandal-soft p-3 text-parichay-sandal">
          URL Mode keeps only included content. Reloading loses private, omitted and excluded answers, along with anything outside a summary. Choose Save private file in Review sharing to keep the entire draft.
        </p>
      )}

      <nav className="hidden sm:flex flex-wrap gap-2 rounded-sm border border-parichay-border bg-parichay-control-selected p-1" aria-label="Intro review steps">
        <ArtifactTabButton active={activeTab === "preview"} onClick={() => moveToTab("preview")}>
          Preview
        </ArtifactTabButton>
        <ArtifactTabButton active={activeTab === "review"} onClick={() => moveToTab("review")}>
          Review sharing
        </ArtifactTabButton>
        <ArtifactTabButton active={activeTab === "send"} onClick={() => moveToTab("send")} disabled={!hasVisitedReview}>
          Send / Export
        </ArtifactTabButton>
      </nav>

      <div className="sm:hidden space-y-3">
        <p className="type-meta text-parichay-muted">
          Step {activeTab === "preview" ? 1 : activeTab === "review" ? 2 : 3} of 3 —{" "}
          <span className="text-parichay-heading">
            {activeTab === "preview" ? "Preview" : activeTab === "review" ? "Review sharing" : "Send / Export"}
          </span>
        </p>
      </div>

      {activeTab === "preview" && (
        <div className="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
          <PreviewFrame manual={preview} printable={!printSeparately} />
          <div className="min-w-0 space-y-4 lg:sticky lg:top-28">
            <PreviewModeToggle
              policy={policy}
              viewMode={viewMode}
              onViewModeChange={setPreviewMode}
            />
            <button
              type="button"
              onClick={() => moveToTab("review")}
              className="type-ui-label inline-flex min-h-12 w-full items-center justify-center rounded-md bg-parichay-accent px-4 text-parichay-on-accent transition-colors hover:bg-parichay-accent-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-parichay-focus focus-visible:ring-offset-2"
            >
              Review sharing
            </button>
          </div>
        </div>
      )}

      {activeTab === "review" && (
        <div className="mx-auto max-w-4xl space-y-8">
          <VisibilityControls
            config={workspace.config}
            policy={policy}
            onSectionToggle={toggleSection}
            onFormatChange={workspace.updateArtifactFormat}
            onToneChange={workspace.updateTone}
          />
          <section className="rounded-lg border border-parichay-border bg-parichay-surface p-5 md:p-6">
            <button
              type="button"
              onClick={() => setIsAnswerReviewOpen((current) => !current)}
              aria-expanded={isAnswerReviewOpen}
              aria-controls={isAnswerReviewOpen ? "answer-review-panel" : undefined}
              className="type-ui-label flex min-h-11 w-full items-center justify-between gap-4 text-left text-parichay-heading transition-colors hover:text-parichay-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-parichay-focus focus-visible:ring-offset-2"
            >
              Review individual answers
              <span className="text-parichay-muted">{isAnswerReviewOpen ? "Close" : "Open"}</span>
            </button>
            {isAnswerReviewOpen && (
              <div id="answer-review-panel" className="mt-5">
                <AnswerReview workspace={workspace} />
              </div>
            )}
          </section>
          {workspace.exportDraftJson && workspace.importDraftJson && (
            <DraftBackupControls
              mode={workspace.mode}
              onExportJson={workspace.exportDraftJson}
              onImportJson={workspace.importDraftJson}
            />
          )}
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-3">
            <button
              type="button"
              onClick={() => moveToTab("preview")}
              className="type-ui-label sm:hidden inline-flex min-h-12 items-center justify-center rounded-md border border-parichay-border bg-parichay-surface px-5 text-parichay-text transition-colors hover:bg-parichay-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-parichay-focus focus-visible:ring-offset-2"
            >
              Back to Preview
            </button>
            <button
              type="button"
              onClick={() => moveToTab("send")}
              className="type-ui-label inline-flex min-h-12 items-center justify-center rounded-md bg-parichay-accent px-5 text-parichay-on-accent transition-colors hover:bg-parichay-accent-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-parichay-focus focus-visible:ring-offset-2"
            >
              Continue to Send / Export
            </button>
          </div>
        </div>
      )}

      {activeTab === "send" && (
        <div className="grid min-w-0 gap-10 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start">
          <PreviewFrame artifactRef={artifactRef} manual={policy.manual} printable />
          <div className="min-w-0 space-y-8 lg:sticky lg:top-28">
            {policy.exportMode === "private" && (
              <p className="type-caption text-parichay-private">
                These files include private answers. Choose Full intro or Summary intro in Review sharing to send a link.
              </p>
            )}
            {policy.manual.sections.length > 0 && (
              <ExportControls
                isExporting={isExporting}
                exportError={exportError}
                viewMode={policy.exportMode}
                onExportImage={exportAsImage}
                onPrint={printManual}
              />
            )}
            {!policy.sharedUrl && policy.exportMode === "included" && policy.manual.sections.length > 0 && (
              <p role="alert" className="type-caption text-parichay-danger">
                This intro could not fit in a link. Save an image or PDF, or include fewer sections.
              </p>
            )}
            {policy.sharedUrl && (
              <ShareControls
                mode={workspace.mode}
                sharedUrl={policy.sharedUrl}
                copied={copied}
                copiedMessage={copiedMessage}
                failedCopy={failedCopy}
                onCopyLink={copyLink}
                onCopyMessage={copyMessage}
              />
            )}
            {(policy.sharedUrl || urlMode) && (
              <div className="space-y-3">
                <p className="type-caption text-parichay-muted">
                  {urlMode
                    ? "URL Mode updates the address bar as you edit included content. Anyone with the link can read it."
                    : "Copying a link keeps this tab in Memory Mode. Turn on URL Mode to keep included content in the address bar as you edit."}
                </p>
                <SoftButton variant="secondary" onClick={() => workspace.setStorageMode(urlMode ? "memory" : "url")}>
                  {urlMode ? "Turn off URL Mode" : "Turn on URL Mode"}
                </SoftButton>
              </div>
            )}
            {policy.sharedUrl && (
              <MobileExportBar
                copied={copied}
                copyError={Boolean(failedCopy)}
                exportError={exportError}
                isExporting={isExporting}
                onCopyLink={copyLink}
                onExportImage={exportAsImage}
              />
            )}
            <div className="sm:hidden pt-4">
              <button
                type="button"
                onClick={() => moveToTab("review")}
                className="type-ui-label w-full inline-flex min-h-12 items-center justify-center rounded-md border border-parichay-border bg-parichay-surface px-5 text-parichay-text transition-colors hover:bg-parichay-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-parichay-focus focus-visible:ring-offset-2"
              >
                Back to Review
              </button>
            </div>
          </div>
        </div>
      )}

      {printSeparately && (
        <div data-print-root className="hidden" inert aria-hidden="true">
          <ManualPreview manual={policy.manual} mode={workspace.mode} />
        </div>
      )}
    </div>
  );
}

function ArtifactTabButton({
  active,
  disabled,
  onClick,
  children,
}: {
  active: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-current={active ? "step" : undefined}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "type-ui-label min-h-11 rounded-sm px-4 py-1.5 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-parichay-focus focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
        active ? "bg-parichay-control text-parichay-text shadow-sm" : "text-parichay-muted hover:bg-parichay-control-hover hover:text-parichay-text"
      )}
    >
      {children}
    </button>
  );
}

function PreviewFrame({
  artifactRef,
  manual,
  printable,
}: {
  artifactRef?: RefObject<HTMLDivElement | null>;
  manual: ComposedManual;
  printable: boolean;
}) {
  return (
    <div className="min-w-0 overflow-hidden rounded-bezel-outer bg-parichay-surface-preview p-3 md:p-6 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]">
      <div ref={artifactRef} data-print-root={printable || undefined} className="mx-auto w-full max-w-full lg:max-w-3xl origin-top overflow-hidden rounded-bezel-inner border border-parichay-paper-border bg-parichay-paper max-sm:max-h-[55dvh] max-sm:overflow-y-auto">
        <ManualPreview manual={manual} mode={manual.mode} className="max-h-none border-none shadow-none" />
      </div>
    </div>
  );
}
