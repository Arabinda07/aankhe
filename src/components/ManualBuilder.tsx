/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useParams, useBlocker, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useManualState, shouldShowHashRestoreError } from '../hooks/useManualState';
import type { ManualState, OnboardingContext } from '../lib/schemaTypes';
import { useQuestionController } from '../hooks/useQuestionController';
import { QuestionStep } from './QuestionStep';
import { ManualPreview } from './ManualPreview';
import { DraftBackupControls } from './DraftBackupControls';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BookOpenText } from '@phosphor-icons/react/dist/csr/BookOpenText';
import { PencilSimpleLine } from '@phosphor-icons/react/dist/csr/PencilSimpleLine';
import { ArrowLineRight } from '@phosphor-icons/react/dist/csr/ArrowLineRight';
import { createDefaultManualState, isSupportedManualMode } from "../lib/manualWorkspace";
import { decodeState } from "../lib/stateCompression";
import { manualModePath } from '../lib/routes';
import { ErrorBoundary } from './ErrorBoundary';
import { SoftButton } from './SoftButton';
import { useIsMobile } from '../hooks/useIsMobile';
import { useSwipeBack } from '../hooks/useSwipeBack';
import { CaretDown } from '@phosphor-icons/react/dist/csr/CaretDown';

const ArtifactStudio = lazy(() =>
  import("./ArtifactStudio").then((module) => ({
    default: module.ArtifactStudio,
  }))
);

interface ManualBuilderProps {
  onBack: () => void;
}

export function ManualBuilder({ onBack }: ManualBuilderProps) {
  const { mode } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  // A cross-mode restore must never put a private draft into history.state.
  const pending = useRef<ManualState | null>(null);
  useLayoutEffect(() => { pending.current = null; }, [location.key]);
  if (!isSupportedManualMode(mode)) return <Navigate to="/" replace />;

  const restore = (draft: ManualState) => {
    pending.current = draft;
    navigate(manualModePath(draft.mode) + location.search, { replace: true });
  };
  return (
    <ManualSession
      key={location.key + location.hash}
      onBack={onBack}
      mode={mode}
      imported={pending.current}
      restore={restore}
    />
  );
}

function ManualSession({ onBack, mode, imported, restore }: ManualBuilderProps & {
  mode: ManualState["mode"];
  imported: ManualState | null;
  restore: (draft: ManualState) => void;
}) {
  const location = useLocation();
  const [saved] = useState(() => location.hash.startsWith("#s=") ? decodeState(location.hash.slice(3)) : null);
  const [hashError, setHashError] = useState(() => shouldShowHashRestoreError(location.hash, saved));
  const [initial] = useState(() => imported ?? saved ?? createDefaultManualState(
    mode, "memory", location.state?.onboarding as OnboardingContext | undefined
  ));
  const restoring = useRef(false);
  const { manual, syncError, clearAddress } = useManualState(initial, draft => {
    restoring.current = true;
    restore(draft);
  });
  const [view, setView] = useState<"shared" | "build" | "artifact">(saved ? "shared" : "build");
  const hasManualContent = manual.visibilityCounts.answeredCount > 0;
  const unsaved = view !== "shared" && hasManualContent &&
    (manual.storageMode === "memory" || manual.hasLocalOnlyContent);
  const blocker = useBlocker(() => unsaved && !restoring.current);
  useEffect(() => {
    if (blocker.state !== "blocked") return;
    if (window.confirm("Leave this intro? You’ll lose answers saved only in this tab. Cancel and download a backup to keep them.")) blocker.proceed();
    else blocker.reset();
  }, [blocker]);
  useEffect(() => {
    if (!unsaved) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = true;
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unsaved]);

  const clearHashError = () => {
    clearAddress();
    setHashError(false);
  };

  const prefersReducedMotion = useReducedMotion();
  const isMobile = useIsMobile();
  const [sectionsOpen, setSectionsOpen] = useState(false);

  const controller = useQuestionController(manual.config, manual, () => setView("artifact"));
  const swipeBackHandlers = useSwipeBack({
    enabled: isMobile && !prefersReducedMotion,
    onBack,
  });

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [view]);

  if (saved && saved.mode !== mode) {
    return <Navigate to={manualModePath(saved.mode) + location.search + location.hash} replace />;
  }

  const shared = view === "shared" ? manual.composeManual({ viewMode: "included" }) : null;
  const viewMotion = prefersReducedMotion
    ? {
        initial: { opacity: 1 },
        animate: { opacity: 1 },
        exit: { opacity: 1 },
        transition: { duration: 0 },
      }
    : {
        initial: { opacity: 0, y: 8 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -8 },
        transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] as const },
      };
  return (
    <div
      className="w-full font-sans transition-colors bg-parichay-bg text-parichay-text relative"
      data-manual-builder={view}
      {...swipeBackHandlers}
    >
      {view === "build" && (
        <div className="reader-gutter pt-4 sm:pt-6">
          <div className="reading-column">
            <nav aria-label="Intro builder" className="type-ui-label grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 text-parichay-muted">
              <button aria-label="Exit intro" className="min-h-11 min-w-11 text-left hover:text-parichay-accent" onClick={onBack}>Exit</button>
              <button
                aria-expanded={sectionsOpen}
                aria-controls="sections"
                onClick={() => setSectionsOpen(!sectionsOpen)}
                className="flex min-h-11 min-w-0 flex-wrap items-center justify-center gap-x-2 py-1 hover:text-parichay-accent"
              >
                <span className="sr-only">Sections, </span>
                <span>{controller.section?.title}</span>
                <span className="type-meta inline-flex items-center gap-1">
                  <span>{controller.currentStepIndex + 1} / {controller.totalSteps}</span>
                  <CaretDown size={14} aria-hidden="true" className={sectionsOpen ? "rotate-180" : ""} />
                </span>
              </button>
              <button disabled={!hasManualContent} onClick={() => { setSectionsOpen(false); setView("artifact"); }}
                className="min-h-11 whitespace-nowrap enabled:text-parichay-accent">
                Preview<span className="hidden sm:inline"> intro</span>
              </button>
            </nav>
            <nav id="sections" aria-label="Jump to section" hidden={!sectionsOpen} className="type-ui-label py-2">
              {controller.sectionsWithProgress.map(sec => (
                <button
                  key={sec.id}
                  onClick={() => {
                    setSectionsOpen(false);
                    controller.jumpToSection(sec.id);
                    if (sec.firstStepIndex === controller.currentStepIndex) document.querySelector<HTMLElement>(".type-question-builder")?.focus();
                  }}
                  aria-current={sec.isCurrent ? "step" : undefined}
                  className="flex min-h-11 w-full items-center justify-between gap-3 text-left hover:text-parichay-accent aria-current:text-parichay-accent"
                >
                  {sec.title}
                  <span className="type-meta">{sec.answeredCount}/{sec.totalCount}</span>
                </button>
              ))}
              {controller.nextUnansweredIndex >= 0 && (
                <button className="inline-flex min-h-11 items-center gap-2 text-parichay-accent"
                  onClick={() => { setSectionsOpen(false); controller.jumpToNextUnanswered(); }}>
                  <ArrowLineRight size={16} aria-hidden="true" /> Next unanswered
                </button>
              )}
            </nav>
          </div>
        </div>
      )}
      <div className={view === "shared" ? "reader-gutter pb-12 pt-8 sm:pt-12" : view === "build" ? "reader-gutter mx-auto max-w-[41rem] pt-5 pb-[calc(var(--safe-area-bottom)+1rem)]" : "max-w-7xl mx-auto reader-gutter pt-3"}>
        {imported && view === "build" && <p role="status" className="type-caption mb-6">Draft restored in Memory Mode.</p>}
        {syncError && (
          <div role="alert" className="type-caption mb-6 text-parichay-danger">
            <p>The link could not be updated. This tab is in Memory Mode. Download a backup to keep your draft.</p>
            {window.location.hash.startsWith("#s=") && (
              <>
                <p>Do not share the address bar link. It may still include answers you removed.</p>
                <SoftButton size="sm" variant="secondary" onClick={clearAddress}>Clear old link</SoftButton>
              </>
            )}
          </div>
        )}
        {view === "build" && manual.storageMode === "url" && (
          <p role="status" className="type-caption mb-6 text-parichay-sandal">
            URL Mode updates the address bar with included content only. Reloading restores only that version. Download a backup below to keep the entire draft.
          </p>
        )}
        {hashError && manual.storageMode === "memory" && (
          <div role="alert" className="reading-column mb-6 space-y-2">
            <p className="type-ui-label text-parichay-danger">Link could not be restored</p>
            <p className="type-caption">This link may be incomplete. Ask the sender for the full link or start a new intro below.</p>
            <SoftButton size="sm" variant="secondary" onClick={clearHashError}>Dismiss</SoftButton>
          </div>
        )}
        <AnimatePresence mode="wait">
          {shared && !shared.sections.length ? (
            <div key="empty" data-shared-intro className="reading-column space-y-4">
              <h1 className="type-serif-title-page">This link has no answers</h1>
              <p className="type-body">Ask the sender to check what they included and send you a new link.</p>
              <SoftButton onClick={onBack}>Create your own</SoftButton>
            </div>
          ) : shared ? (
            <motion.div
              key="shared"
              {...viewMotion}
              className="reading-column"
            >
              <div data-shared-intro>
                <ManualPreview manual={shared} titleLevel={1} />
              </div>
              <div className="mt-8 space-y-2">
                <p className="type-caption text-parichay-muted">
                  You’re reading the answers the sender chose to share.
                </p>
                <nav aria-label="Shared intro actions" className="flex flex-wrap items-center gap-x-5">
                  <button
                    type="button"
                    className="type-ui-label inline-flex min-h-11 items-center gap-2 text-parichay-muted hover:text-parichay-accent"
                    onClick={() => { clearAddress(); setView("build"); }}
                  >
                    <PencilSimpleLine size={18} aria-hidden="true" />Edit a copy
                  </button>
                  <button
                    type="button"
                    className="type-ui-label inline-flex min-h-11 items-center gap-2 text-parichay-muted hover:text-parichay-accent"
                    onClick={() => { clearAddress(); setView("artifact"); }}
                  >
                    <BookOpenText size={18} aria-hidden="true" />Review &amp; export
                  </button>
                  <button type="button" className="type-ui-label min-h-11 text-parichay-accent" onClick={onBack}>
                    Create your own
                  </button>
                </nav>
              </div>
            </motion.div>
          ) : view === "build" ? (
            <motion.div
              key="build"
              {...viewMotion}
              className="reading-column"
            >
              <QuestionStep key={controller.currentQuestion.id} {...controller.getStepProps()} />
              <details className="mt-6">
                <summary className="type-ui-label min-h-11 cursor-pointer py-3 text-parichay-muted">Draft backup</summary>
                <DraftBackupControls
                  compact
                  mode={manual.mode}
                  onExportJson={manual.exportDraftJson!}
                  onImportJson={manual.importDraftJson!}
                />
              </details>
              <motion.div
                aria-hidden="true"
                className="postbox"
                viewport={{ amount: 0.8 }}
                onViewportEnter={entry => entry?.target.classList.add("in-view")}
                onViewportLeave={entry => entry?.target.classList.remove("in-view")}
              />
            </motion.div>
          ) : (
            <motion.div
              key="artifact"
              {...viewMotion}
            >
              <ErrorBoundary fallback={
                <div role="alert" className="reading-column space-y-4 py-6">
                  <h1 className="type-serif-title-page">Preview couldn’t open</h1>
                  <p className="type-body">Your answers are still here. Download a draft backup before reloading this tab.</p>
                  <SoftButton onClick={() => setView("build")}>Back to answers</SoftButton>
                </div>
              }>
                <Suspense fallback={<p role="status" className="reading-column type-caption py-6 text-parichay-muted">Preparing your preview…</p>}>
                  <ArtifactStudio
                    manual={manual}
                    onBackToAnswers={() => setView("build")}
                    onExit={onBack}
                  />
                </Suspense>
              </ErrorBoundary>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
