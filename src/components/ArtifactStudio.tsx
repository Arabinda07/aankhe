/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { type ReactNode, type RefObject, useRef, useState, useMemo } from "react";
import type { ManualWorkspace } from "../hooks/useManualState";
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
import { lazy, Suspense, useEffect } from "react";
import { useInstallPrompt } from "../hooks/useInstallPrompt";
import type { ModeId } from "../lib/schemaTypes";

const InstallSheet = lazy(() =>
  import("./InstallSheet").then((module) => ({
    default: module.InstallSheet,
  }))
);

interface ArtifactStudioProps {
  manual: ManualWorkspace;
  onRestoredMode?: (mode: ModeId) => void;
}

type ArtifactTab = "preview" | "review" | "send";
const defaultArtifactTab: ArtifactTab = "preview";

export function ArtifactStudio({ manual: workspace, onRestoredMode }: ArtifactStudioProps) {
  const artifactRef = useRef<HTMLDivElement>(null);
  const [viewMode, setViewMode] = useState<ManualViewMode>("included");
  const [excludedSections, setExcludedSections] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<ArtifactTab>(defaultArtifactTab);
  const [hasVisitedReview, setHasVisitedReview] = useState(false);
  const [isAnswerReviewOpen, setIsAnswerReviewOpen] = useState(false);
  const { isStandalone, isDismissed } = useInstallPrompt();
  const [isInstallSheetOpen, setIsInstallSheetOpen] = useState(false);
  const [hasShownInstallPrompt, setHasShownInstallPrompt] = useState(false);

  const triggerInstallPrompt = () => {
    if (isStandalone || isDismissed || hasShownInstallPrompt) return;
    setHasShownInstallPrompt(true);
    setTimeout(() => setIsInstallSheetOpen(true), 1500);
  };

  const policy = useMemo(
    () => createArtifactStudioPolicy(workspace, { viewMode, excludedSections }),
    [excludedSections, viewMode, workspace]
  );

  const {
    isExporting,
    copied,
    copyError,
    exportError,
    exportAsImage,
    printManual,
    copyLink
  } = useArtifactExport(artifactRef, workspace.mode, policy.sharedUrl, viewMode);

  const toggleSection = (sectionId: string) => {
    setExcludedSections((prev) => toggleExcludedSection(prev, sectionId));
  };

  const copyIncludedLink = () => {
    if (workspace.storageMode !== "url") {
      workspace.setStorageMode("url");
    }
    copyLink();
  };

  const moveToTab = (tab: ArtifactTab) => {
    if (tab === "send" && !hasVisitedReview) return;
    if (tab === "review") {
      setHasVisitedReview(true);
      triggerInstallPrompt();
    }
    setActiveTab(tab);
  };

  useEffect(() => {
    if (copied || isExporting) {
      triggerInstallPrompt();
    }
  }, [copied, isExporting]);

  return (
    <div className="min-w-0 space-y-12 pb-24">
      <div aria-live="polite" className="sr-only">
        {copied ? "Link copied to clipboard" : ""}
        {copyError ? "Could not copy the link" : ""}
        {isExporting ? "Exporting image..." : ""}
      </div>
      <div className="space-y-4 text-center md:text-left">
        <h2 className="type-serif-title-page text-parichay-heading">Your intro is ready</h2>
        <p className="type-lead text-parichay-muted">Review what people will see before you send it.</p>
      </div>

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
        <div className="grid min-w-0 gap-8 lg:grid-cols-[1fr_320px] lg:items-start">
          <PreviewFrame artifactRef={artifactRef} policy={policy} mode={workspace.mode} />
          <div className="min-w-0 space-y-4 lg:sticky lg:top-28">
            <PreviewModeToggle
              policy={policy}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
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
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            onSectionToggle={toggleSection}
            onFormatChange={workspace.updateArtifactFormat}
            onToneChange={workspace.updateTone}
          />
          <section className="rounded-lg border border-parichay-border bg-parichay-surface p-5 md:p-6">
            <button
              type="button"
              onClick={() => setIsAnswerReviewOpen((current) => !current)}
              aria-expanded={isAnswerReviewOpen}
              aria-controls="answer-review-panel"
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
              onRestoredMode={onRestoredMode}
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
          <PreviewFrame artifactRef={artifactRef} policy={policy} mode={workspace.mode} />
          <div className="min-w-0 space-y-8 lg:sticky lg:top-28">
            <div className="hidden space-y-8 sm:block">
              <ExportControls
                isExporting={isExporting}
                exportError={exportError}
                viewMode={viewMode}
                onExportImage={exportAsImage}
                onPrint={printManual}
              />
              <ShareControls
                mode={workspace.mode}
                storageMode={workspace.storageMode}
                sharedUrl={policy.sharedUrl}
                copied={copied}
                copyError={copyError}
                onCopyLink={copyIncludedLink}
                onCreateLink={() => workspace.setStorageMode("url")}
              />
            </div>
            <MobileExportBar
              copied={copied}
              copyError={copyError}
              exportError={exportError}
              isExporting={isExporting}
              onCopyLink={copyIncludedLink}
              onExportImage={exportAsImage}
            />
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

      {isInstallSheetOpen && (
        <Suspense fallback={null}>
          <InstallSheet open={isInstallSheetOpen} onOpenChange={setIsInstallSheetOpen} />
        </Suspense>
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
  policy,
  mode,
}: {
  artifactRef: RefObject<HTMLDivElement | null>;
  policy: ReturnType<typeof createArtifactStudioPolicy>;
  mode: ManualWorkspace["mode"];
}) {
  return (
    <div className="min-w-0 overflow-hidden rounded-bezel-outer bg-parichay-surface-preview p-3 md:p-6 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]">
      <div ref={artifactRef} className="mx-auto w-full max-w-full lg:max-w-3xl origin-top overflow-hidden rounded-bezel-inner border border-parichay-paper-border bg-parichay-paper max-sm:max-h-[55dvh] max-sm:overflow-y-auto">
        <ManualPreview manual={policy.manual} mode={mode} className="max-h-none border-none shadow-none" />
      </div>
    </div>
  );
}
