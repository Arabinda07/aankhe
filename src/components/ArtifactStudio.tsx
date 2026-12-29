/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useLayoutEffect, type RefObject, useRef, useState, useMemo } from "react";
import type { ManualWorkspace } from "../lib/manualWorkspace";
import { ManualPreview } from "./ManualPreview";
import { useArtifactExport } from "../hooks/useArtifactExport";
import type { ManualViewMode } from "../lib/visibilityPolicy";
import { createArtifactStudioPolicy } from "../lib/artifactStudioPolicy";
import { ExportControls } from "./artifact/ExportControls";
import { ShareControls } from "./artifact/ShareControls";
import { Disclosure, PreviewModeToggle, VisibilityControls } from "./artifact/VisibilityControls";
import { ArrowUp } from "@phosphor-icons/react/dist/csr/ArrowUp";
import { Copy } from "@phosphor-icons/react/dist/csr/Copy";
import { CaretLeft } from "@phosphor-icons/react/dist/csr/CaretLeft";
import type { ComposedManual } from "../lib/schemaTypes";
import { SoftButton } from "./SoftButton";

interface ArtifactStudioProps {
  manual: ManualWorkspace;
  onBackToAnswers: () => void;
  onExit: () => void;
}

type ArtifactTab = "preview" | "review" | "send";

export function ArtifactStudio({ manual: workspace, onBackToAnswers, onExit }: ArtifactStudioProps) {
  const artifactRef = useRef<HTMLDivElement>(null);
  const [previewMode, setPreviewMode] = useState<ManualViewMode>();
  const [activeTab, moveToTab] = useState<ArtifactTab>("preview");
  const policy = useMemo(() => createArtifactStudioPolicy(workspace), [workspace]);
  const viewMode = previewMode ?? policy.exportMode;
  const preview = viewMode === policy.exportMode ? policy.manual : workspace.composeManual({ viewMode });
  const printSeparately = activeTab === "review" ||
    (activeTab === "preview" && viewMode === "private" && policy.exportMode === "included");
  const shareLabel = policy.exportMode === "private" ? "Save private copy" : "Share or save";
  const format = policy.formatOptions.find(option => option.id === workspace.artifactFormat);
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

  const step = useRef<HTMLHeadingElement>(null);
  function focusStep() {
    step.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  useLayoutEffect(focusStep, [activeTab]);

  const [longDocument, setLongDocument] = useState(false);
  useLayoutEffect(() => {
    const paper = artifactRef.current;
    if (!paper) return;
    const measure = () => setLongDocument(paper.offsetHeight > window.innerHeight);
    const observer = new ResizeObserver(measure);
    observer.observe(paper);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [activeTab]);

  return (
    <div className="min-w-0 space-y-6 pb-12 @container">
      <div aria-live="polite" className="sr-only">
        {copied ? "Link copied to clipboard" : ""}
        {copiedMessage && !copied ? "Message and link copied to clipboard" : ""}
        {isExporting ? "Exporting image..." : ""}
      </div>
      <nav aria-label="Intro review steps" className="reading-column type-ui-label flex items-center justify-between gap-2">
        <button type="button" aria-label="Back to answers" onClick={onBackToAnswers} className="flex min-h-11 items-center gap-1 text-parichay-muted hover:text-parichay-accent">
          <CaretLeft size={16} aria-hidden="true" />
          <span className="sm:hidden">Answers</span><span className="hidden sm:inline">Back to answers</span>
        </button>
        <h1 ref={step} tabIndex={-1} aria-current="step" className="type-ui-label text-center">
          {activeTab === "preview" ? "Preview" : activeTab === "review" ? "Review sharing" : shareLabel}
          <span className="type-meta ml-2 whitespace-nowrap text-parichay-muted">{activeTab === "preview" ? 1 : activeTab === "review" ? 2 : 3} / 3</span>
        </h1>
        <button type="button" aria-label="Exit intro" className="min-h-11 min-w-11 text-right text-parichay-muted hover:text-parichay-accent" onClick={onExit}>Exit</button>
      </nav>

      {urlMode && workspace.hasLocalOnlyContent && (
        <p role="status" className="reading-column type-caption text-parichay-sandal">
          Refreshing restores only what’s in the address bar. You’ll lose private and omitted answers, excluded sections and anything left out of a summary. Download a backup in Review sharing to keep everything.
        </p>
      )}

      {activeTab === "preview" && (
        <div className="reading-column space-y-8">
          <PreviewModeToggle viewMode={viewMode} onViewModeChange={setPreviewMode} />
          {preview.sections.length ? (
            <PreviewDocument manual={preview} printable={!printSeparately} />
          ) : (
            <p className="type-artifact-prose">There’s nothing in this view yet. Go back to your answers or review which sections and answers you’ve included.</p>
          )}
          <SoftButton forward onClick={() => moveToTab("review")} className="flex w-full sm:ml-auto sm:w-52">
            Review sharing
          </SoftButton>
        </div>
      )}

      {activeTab === "review" && (
        <div className="reading-column space-y-6">
          <VisibilityControls workspace={workspace} policy={policy} />
          <div className="flex flex-col-reverse items-center justify-between gap-3 sm:flex-row sm:flex-wrap">
            <button type="button" onClick={() => moveToTab("preview")}
              className="type-ui-label flex min-h-11 items-center gap-1 text-parichay-muted hover:text-parichay-accent">
              <CaretLeft size={16} aria-hidden="true" />Back to Preview
            </button>
            {policy.manual.sections.length > 0 && (
              <SoftButton forward onClick={() => moveToTab("send")} className="w-full px-4 sm:w-auto sm:gap-6">
                {policy.exportMode === "private" ? "Save private copy" : "Continue to share or save"}
              </SoftButton>
            )}
          </div>
        </div>
      )}

      {activeTab === "send" && (
        <div className="mx-auto grid max-w-[38rem] gap-y-8 [overflow-wrap:anywhere] @min-[56rem]:max-w-[59rem] @min-[56rem]:grid-cols-[1fr_18rem] @min-[56rem]:gap-x-12">
          <div className="min-w-0 space-y-4 @min-[56rem]:col-start-2 @min-[56rem]:row-start-1">
            <button type="button" className="type-ui-label flex min-h-11 items-center gap-1 text-parichay-accent"
              onClick={() => moveToTab("review")}>
              <CaretLeft size={16} aria-hidden="true" />
              <span className="sm:hidden">Back to Review</span><span className="hidden sm:inline">Review sharing</span>
            </button>
            {policy.exportMode === "included" && <h2 className="type-serif-title-page">{format?.label}</h2>}
            {policy.exportMode === "private" && (
              <p className="type-ui-label text-parichay-private">
                Keep these files on your device. Your image or PDF can include private answers. To share a link, choose Full intro or Summary intro in Review sharing.
              </p>
            )}
            {policy.sharedUrl && (
              <SoftButton className="w-full" onClick={copyLink}>
                <Copy size={20} aria-hidden="true" />
                {copied ? "Link copied" : "Copy link"}
              </SoftButton>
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
            <div>
              {policy.sharedUrl && (
                <ShareControls
                  mode={workspace.mode}
                  sharedUrl={policy.sharedUrl}
                  copiedMessage={copiedMessage}
                  failedCopy={failedCopy}
                  onCopyMessage={copyMessage}
                />
              )}
              {urlMode ? (
                <div className="space-y-2">
                  <p className="type-caption text-parichay-muted">
                    URL Mode is on. Your browser history may contain the included answers in your public version. Private and omitted answers stay out.
                  </p>
                  <SoftButton variant="secondary" onClick={() => workspace.setStorageMode("memory")}>
                    Turn off URL Mode
                  </SoftButton>
                </div>
              ) : policy.sharedUrl && (
                <Disclosure label="URL Mode">
                  <p className="type-caption mb-3 text-parichay-muted">
                    Copying keeps you in Memory Mode. URL Mode updates the address bar as you edit. Your browser may keep included answers in its history.
                  </p>
                  <SoftButton variant="secondary" onClick={() => workspace.setStorageMode("url")}>
                    Turn on URL Mode
                  </SoftButton>
                </Disclosure>
              )}
            </div>
            {policy.sharedUrl && (
              <p className="type-caption text-parichay-muted">
                Anyone with this link can read this version. Later edits won’t change links you’ve already copied.
              </p>
            )}
          </div>
          <div className="min-w-0 @min-[56rem]:col-start-1 @min-[56rem]:row-start-1">
            <PreviewDocument artifactRef={artifactRef} manual={policy.manual} printable />
            {longDocument && policy.sharedUrl && (
              <button type="button" onClick={focusStep}
                className="type-ui-label mt-6 mb-[var(--safe-area-bottom)] flex min-h-11 items-center gap-2 text-parichay-accent">
                Back to sharing <ArrowUp size={16} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}

      {printSeparately && (
        <div data-print-root className="hidden" inert aria-hidden="true">
          <ManualPreview manual={policy.manual} />
        </div>
      )}
    </div>
  );
}

function PreviewDocument({
  artifactRef,
  manual,
  printable,
}: {
  artifactRef?: RefObject<HTMLDivElement | null>;
  manual: ComposedManual;
  printable: boolean;
}) {
  return (
    <div ref={artifactRef} data-print-root={printable || undefined} className="min-w-0 bg-parichay-paper">
      <ManualPreview manual={manual} titleLevel={2} />
    </div>
  );
}
