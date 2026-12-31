import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { CaretLeft } from "@phosphor-icons/react/dist/csr/CaretLeft";
import type { ManualWorkspace } from "../lib/manualWorkspace";
import { createArtifactStudioPolicy } from "../lib/artifactStudioPolicy";
import { DraftBackupControls } from "./DraftBackupControls";
import { ManualPreview } from "./ManualPreview";
import { ExportControls } from "./artifact/ExportControls";
import { Disclosure, VisibilityControls } from "./artifact/VisibilityControls";
import { SoftButton } from "./SoftButton";

interface ArtifactStudioProps {
  manual: ManualWorkspace;
  onBackToAnswers: () => void;
  onExit: () => void;
}

export function ArtifactStudio({ manual: workspace, onBackToAnswers, onExit }: ArtifactStudioProps) {
  const policy = useMemo(() => createArtifactStudioPolicy(workspace), [workspace]);
  const { manual, reviewCounts: counts } = policy;
  const privateCopy = policy.exportMode === "private";
  const [review, setReview] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    heading.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [review, !review && privateCopy]);

  const urlMode = workspace.storageMode === "url";
  const ready = manual.sections.length > 0;
  return (
    <div className="studio-layout pb-28">
      <nav aria-label="Intro actions" className="studio-nav type-ui-label">
        <SoftButton variant="secondary" onClick={onBackToAnswers}>
          <CaretLeft size={16} aria-hidden="true" />Back to answers
        </SoftButton>
        <SoftButton variant="ghost" aria-label="Exit intro" onClick={onExit}>Exit</SoftButton>
      </nav>
      <div className="letter-tools">
        <h1 ref={heading} tabIndex={-1} className="type-serif-title-page w-full mt-3">
          {review ? "Review what’s included" : privateCopy ? "Your private copy" :
            !ready ? "Nothing included yet" : manual.artifactFormat === "summary" ? "Your summary is ready" : "Your introduction is ready"}
        </h1>
        {urlMode && workspace.hasLocalOnlyContent && (
          <p role="status" className="type-caption text-parichay-sandal">
            Refreshing restores only what’s in the address bar. Download a draft backup below to keep private and omitted answers and excluded sections.
          </p>
        )}
        {!review && (
          <>
            <p className="type-caption text-parichay-muted" role="status">
              {counts.included} included · {counts.privateCount} private · {counts.omitted} omitted
            </p>
            <SoftButton onClick={() => setReview(true)}>Change what’s included</SoftButton>
            {privateCopy && <p className="type-caption w-full text-parichay-private">
              Keep this file on your device. It includes private answers from selected sections. Omitted answers stay out.
            </p>}
          </>
        )}
      </div>
      {review ? (
        <VisibilityControls workspace={workspace} policy={policy} onContinue={() => setReview(false)} />
      ) : ready ? (
        <ExportControls manual={manual} sharedUrl={policy.sharedUrl} paper={paper} />
      ) : (
        <p className="type-artifact-prose">{counts.privateCount
          ? "Private answers stay out of this version. View a private copy to save them on this device."
          : "Select a section with answers or change what you include."}</p>
      )}
      <div ref={paper} data-print-root className={review || !ready ? "hidden" : "min-w-0 bg-page"}>
        <ManualPreview manual={manual} titleLevel={2} />
      </div>
      <div className="letter-tools mt-8 border-t border-parichay-border pt-4">
        {workspace.exportDraftJson && workspace.importDraftJson && (
          <Disclosure label="Draft backup">
            <DraftBackupControls compact mode={workspace.mode}
              onExportJson={workspace.exportDraftJson} onImportJson={workspace.importDraftJson} />
          </Disclosure>
        )}
        {!review && (privateCopy ? (
          <SoftButton onClick={() => workspace.updateArtifactFormat(workspace.publicFormat)}>Return to included answers</SoftButton>
        ) : counts.privateCount > 0 && (
          <SoftButton onClick={() => workspace.updateArtifactFormat("private")}>View private copy</SoftButton>
        ))}
        {!review && workspace.onboarding?.depth === "short" && (
          <SoftButton variant="secondary" onClick={() => {
            workspace.updateDepth("manual");
            onBackToAnswers();
          }}>Write more</SoftButton>
        )}
        {!review && (urlMode ? (
          <SoftButton variant="secondary" onClick={() => workspace.setStorageMode("memory")}>Turn off URL Mode</SoftButton>
        ) : policy.sharedUrl && (
          <Disclosure label="URL Mode">
            <p className="type-caption mb-3 text-parichay-muted">
              URL Mode updates the address bar as you edit. Your browser may keep included answers in its history.
            </p>
            <SoftButton onClick={() => workspace.setStorageMode("url")}>Turn on URL Mode</SoftButton>
          </Disclosure>
        ))}
      </div>
    </div>
  );
}
