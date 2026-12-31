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
import { whatsappShareUrl } from "../lib/shareActions";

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
    savingPDF,
    exportAsPDF,
    copied,
    copiedMessage,
    failedCopy,
    exportError,
    exportAsImage,
    printManual,
    copyLink,
    copyMessage,
    nativeShare,
    canNativeShare,
  } = useArtifactExport(artifactRef, workspace.mode, policy.sharedUrl, policy.exportMode, policy.manual);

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
    <div className="studio-layout pb-12">
      <div aria-live="polite" className="sr-only">
        {copied ? "Link copied to clipboard" : ""}
        {copiedMessage && !copied ? "Message and link copied to clipboard" : ""}
        {savingPDF ? "Preparing PDF..." : isExporting ? "Exporting image..." : ""}
      </div>
      <nav aria-label="Intro review steps" className="studio-nav type-ui-label">
        {activeTab === "review" && (
          <button type="button" onClick={() => moveToTab("preview")}
            className="flex min-h-11 items-center gap-1 text-parichay-accent">
            <CaretLeft size={16} aria-hidden="true" />Back to Preview
          </button>
        )}
        {activeTab === "send" && (
          <button type="button" className="flex min-h-11 items-center gap-1 text-parichay-accent"
            onClick={() => moveToTab("review")}>
            <CaretLeft size={16} aria-hidden="true" />
            <span className="sm:hidden">Back to Review</span><span className="hidden sm:inline">Review sharing</span>
          </button>
        )}
        <button type="button" aria-label="Back to answers" onClick={onBackToAnswers} className="mr-auto flex min-h-11 items-center gap-1 text-parichay-accent">
          <CaretLeft size={16} aria-hidden="true" />
          <span className="sm:hidden">Answers</span><span className="hidden sm:inline">Back to answers</span>
        </button>
        <button type="button" aria-label="Exit intro" className="min-h-11 min-w-11 text-right text-parichay-muted hover:text-parichay-accent" onClick={onExit}>Exit</button>
      </nav>
      <h1 ref={step} tabIndex={-1} aria-current="step"
        className={activeTab === "review" ? "type-serif-title-page mx-auto mt-4 mb-6 max-w-[41rem] @min-[54rem]:max-w-none" : "sr-only"}>
        {activeTab === "preview" ? "Preview" : activeTab === "review" ? "Review sharing" : shareLabel + ", " + format?.label}
      </h1>

      {urlMode && workspace.hasLocalOnlyContent && (
        <p role="status" className="reading-column type-caption text-parichay-sandal">
          Refreshing restores only what’s in the address bar. You’ll lose private and omitted answers, excluded sections and anything left out of a summary. Download a backup in Review sharing to keep everything.
        </p>
      )}

      {activeTab === "preview" && (
        <>
          <div className="letter-tools">
            <PreviewModeToggle viewMode={viewMode} onViewModeChange={setPreviewMode} />
            {policy.exportMode === "included" && policy.sharedUrl && (
              <>
                <p className="type-caption text-parichay-muted">
                  {policy.reviewCounts.included} included. Private and omitted answers stay out of the link.
                </p>
                {canNativeShare && (
                  <SoftButton onClick={() => { void nativeShare(); }}>Share</SoftButton>
                )}
                <SoftButton variant={canNativeShare ? "secondary" : "primary"} onClick={copyLink}>
                  {copied ? "Link copied" : "Copy link"}
                </SoftButton>
                <a
                  href={whatsappShareUrl(workspace.mode, policy.sharedUrl)}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="type-ui-label inline-flex min-h-11 items-center text-parichay-accent hover:text-parichay-text"
                >
                  WhatsApp
                </a>
              </>
            )}
            {workspace.onboarding?.depth === "short" && (
              <SoftButton variant="secondary" onClick={() => {
                workspace.updateDepth("manual");
                onBackToAnswers();
              }}>
                Write more
              </SoftButton>
            )}
            <SoftButton variant="secondary" forward onClick={() => moveToTab("review")}>Change what’s included</SoftButton>
          </div>
          {preview.sections.length ? (
            <PreviewDocument manual={preview} printable={!printSeparately} />
          ) : (
            <p className="type-artifact-prose">There’s nothing in this view yet. Include at least one answer, or go back and change what you share.</p>
          )}
        </>
      )}

      {activeTab === "review" && (
        <VisibilityControls workspace={workspace} policy={policy} onContinue={() => moveToTab("send")} />
      )}

      {activeTab === "send" && (
        <>
          <div className="letter-tools">
            {policy.exportMode === "private" && (
              <p className="type-ui-label text-parichay-private">
                Keep this file on your device. It can include private answers.
              </p>
            )}
            {policy.sharedUrl && (
              <SoftButton onClick={copyLink}>
                <Copy size={20} aria-hidden="true" />
                {copied ? "Link copied" : "Copy link"}
              </SoftButton>
            )}
            {policy.manual.sections.length > 0 && (
              <ExportControls
                isExporting={isExporting}
                savingPDF={savingPDF}
                onExportPDF={exportAsPDF}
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
            <div className="flex w-full flex-wrap items-start gap-x-5">
              {policy.sharedUrl && (
                <ShareControls
                  mode={workspace.mode}
                  sharedUrl={policy.sharedUrl}
                  copiedMessage={copiedMessage}
                  failedCopy={failedCopy}
                  onCopyMessage={copyMessage}
                  onNativeShare={() => { void nativeShare(); }}
                  nativeShareAvailable={canNativeShare}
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
                Anyone with the link can read this {format?.label.toLowerCase()}. Later edits won’t change it.
              </p>
            )}
          </div>
          <div className="min-w-0">
            <PreviewDocument artifactRef={artifactRef} manual={policy.manual} printable />
            {longDocument && policy.sharedUrl && (
              <button type="button" onClick={focusStep}
                className="type-ui-label mt-6 mb-[var(--safe-area-bottom)] flex min-h-11 items-center gap-2 text-parichay-accent">
                Back to sharing <ArrowUp size={16} aria-hidden="true" />
              </button>
            )}
          </div>
        </>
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
    <div ref={artifactRef} data-print-root={printable || undefined} className="min-w-0 bg-page">
      <ManualPreview manual={manual} titleLevel={2} />
    </div>
  );
}
