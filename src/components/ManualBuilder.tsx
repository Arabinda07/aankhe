/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { useParams, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useManualState } from '../hooks/useManualState';
import type { ModeId, OnboardingContext, StorageMode } from '../lib/schemaTypes';
import { useQuestionController } from '../hooks/useQuestionController';
import { QuestionStep } from './QuestionStep';
import { ManualPreview } from './ManualPreview';
import { DraftBackupControls } from './DraftBackupControls';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BookOpenText } from '@phosphor-icons/react/dist/csr/BookOpenText';
import { CaretLeft } from '@phosphor-icons/react/dist/csr/CaretLeft';
import { FileText } from '@phosphor-icons/react/dist/csr/FileText';
import { PencilSimpleLine } from '@phosphor-icons/react/dist/csr/PencilSimpleLine';
import { FastForward } from '@phosphor-icons/react/dist/csr/FastForward';
import { answerValueIsPresent } from '../lib/answerUiPolicy';
import { manualModePath } from '../lib/routes';
import { SoftButton } from './SoftButton';
import { useIsMobile } from '../hooks/useIsMobile';
import { useSwipeBack } from '../hooks/useSwipeBack';
import { cn } from '../lib/utils';

const ArtifactStudio = lazy(() =>
  import("./ArtifactStudio").then((module) => ({
    default: module.ArtifactStudio,
  }))
);

export interface ManualRouteState {
  mode?: ModeId;
  onboarding?: OnboardingContext;
  storageMode?: StorageMode;
}

interface ManualBuilderProps {
  onBack: () => void;
}

export function ManualBuilder({
  onBack,
}: ManualBuilderProps) {
  const { mode } = useParams<{ mode: ModeId }>();
  const location = useLocation();
  const navigate = useNavigate();
  const routeState = location.state as ManualRouteState | null;
  const {
    isInitialized,
    restoredFromHash,
    dismissRestoredFromHash,
    hashError,
    clearHashError,
    exportDraftJson,
    importDraftJson,
    getManualForRoute,
  } = useManualState({
    initialMode: mode,
    initialOnboarding: routeState?.onboarding,
    initialStorageMode: routeState?.storageMode,
  });

  const manual = getManualForRoute(mode);
  const manualMode = manual?.mode;
  const composed = useMemo(() => manual?.composeManual(), [manual]);
  const sharedComposed = useMemo(
    () => manual?.composeManual({ viewMode: "included" }),
    [manual]
  );

  const hasManualContent = manual?.config.questions.some((question) => (
    answerValueIsPresent(manual.getAnswer(question.id)) ||
    manual.getAnswerNote(question.id).trim().length > 0
  )) ?? false;

  const [view, setView] = useState<"shared" | "build" | "artifact">(() =>
    restoredFromHash ? "shared" : "build"
  );

  const prefersReducedMotion = useReducedMotion();
  const isMobile = useIsMobile();

  const controller = manual ? useQuestionController(manual.config, manual, () => setView("artifact")) : null;
  const swipeBackHandlers = useSwipeBack({
    enabled: isMobile && !prefersReducedMotion,
    onBack,
  });

  useEffect(() => {
    if (!restoredFromHash) {
      manual?.activate();
    }
  }, [manualMode, restoredFromHash]);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [view]);

  const handleRestoredMode = (restoredMode: ModeId) => {
    if (restoredMode !== mode) {
      navigate(manualModePath(restoredMode));
    }
  };

  if (!isInitialized) {
    return <ManualRouteFallback label="Preparing your intro" />;
  }

  if (!manual || !composed || !sharedComposed) {
    return <Navigate to="/" />;
  }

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
        transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] },
      };
  const questionMotion = prefersReducedMotion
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
        transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] },
      };

  return (
    <div
      className="w-full font-sans transition-colors bg-parichay-bg text-parichay-text relative"
      {...swipeBackHandlers}
    >
      {/* Builder Toolbar */}
      <div className="sticky top-14 z-40 w-full bg-parichay-bg/95 backdrop-blur-sm">
        <nav aria-label="Intro builder" className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
          <button
            onClick={onBack}
            className="type-ui-label inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-md px-2 text-parichay-muted transition-colors hover:bg-parichay-control-hover hover:text-parichay-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-parichay-focus focus-visible:ring-offset-2 sm:min-w-0 sm:justify-start"
            aria-label="Exit intro"
          >
            <CaretLeft size={20} weight="light" />
            <span className="hidden sm:inline">Exit intro</span>
          </button>

          {view === "build" && controller && (
            <span className="type-meta absolute left-1/2 -translate-x-1/2 text-parichay-muted sm:hidden">
              {controller.currentStepIndex + 1} / {controller.totalSteps}
            </span>
          )}

          <div className="flex items-center gap-2">
            {view === "shared" && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    dismissRestoredFromHash();
                    setView("build");
                  }}
                  className="type-ui-label inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-3 text-parichay-muted transition-colors hover:bg-parichay-control-hover hover:text-parichay-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-parichay-focus focus-visible:ring-offset-2"
                >
                  <PencilSimpleLine size={18} weight="light" />
                  <span>Edit this intro</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    dismissRestoredFromHash();
                    setView("artifact");
                  }}
                  className="type-ui-label inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-3 text-parichay-muted transition-colors hover:bg-parichay-control-hover hover:text-parichay-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-parichay-focus focus-visible:ring-offset-2"
                >
                  <BookOpenText size={18} weight="light" />
                  <span className="hidden sm:inline">Review & export</span>
                </button>
              </>
            )}
            {view === "build" && hasManualContent && (
              <button
                type="button"
                onClick={() => setView("artifact")}
                className="type-ui-label inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-md px-2 text-parichay-muted transition-colors hover:bg-parichay-control-hover hover:text-parichay-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-parichay-focus focus-visible:ring-offset-2 sm:min-w-0 sm:justify-start"
              >
                <BookOpenText size={20} weight="light" />
                <span className="sm:hidden">Preview</span>
                <span className="hidden sm:inline">Preview intro</span>
              </button>
            )}
            {view === "artifact" && (
              <button
                type="button"
                onClick={() => setView("build")}
                className="type-ui-label inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-md px-2 text-parichay-muted transition-colors hover:bg-parichay-control-hover hover:text-parichay-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-parichay-focus focus-visible:ring-offset-2 sm:min-w-0 sm:justify-start"
              >
                <FileText size={20} weight="light" />
                <span className="hidden sm:inline">Back to answers</span>
              </button>
            )}
          </div>
        </nav>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-16 md:py-24 lg:py-32">
        {hashError && (
          <div className="mb-10 flex items-start gap-4 rounded-lg border border-parichay-danger/25 bg-parichay-danger-soft p-4 text-parichay-text shadow-sm">
            <div className="flex-1 space-y-1">
              <h4 className="type-panel-title text-parichay-heading">
                Link could not be restored
              </h4>
              <p className="type-caption">
                The intro link appears to be corrupted or incomplete. You can start fresh or try another link.
              </p>
            </div>
            <SoftButton
              size="sm"
              variant="secondary"
              onClick={clearHashError}
              className="bg-parichay-surface text-parichay-text border-parichay-border"
            >
              Dismiss
            </SoftButton>
          </div>
        )}
        <AnimatePresence mode="wait">
          {view === "shared" ? (
            <motion.div
              key="shared"
              {...viewMotion}
              className="mx-auto max-w-4xl space-y-10"
            >
              <div className="flex flex-col gap-4 rounded-md border border-parichay-border bg-parichay-surface p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <p className="type-eyebrow text-parichay-sandal">Shared intro page</p>
                  <p className="type-caption text-parichay-muted">
                    You are reading the included version of this intro. Private and omitted answers are never included in shared links.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <SoftButton
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      dismissRestoredFromHash();
                      setView("build");
                    }}
                  >
                    Edit this intro
                  </SoftButton>
                  <SoftButton size="sm" onClick={onBack}>
                    Create your own
                  </SoftButton>
                </div>
              </div>

              <div className="min-w-0 overflow-hidden rounded-bezel-outer bg-parichay-surface-preview p-3 md:p-6">
                <div className="mx-auto w-full overflow-hidden rounded-bezel-inner border border-parichay-paper-border bg-parichay-paper">
                  <ManualPreview
                    manual={sharedComposed}
                    mode={manual.mode}
                    className="max-h-none border-none shadow-none"
                  />
                </div>
              </div>
            </motion.div>
          ) : view === "build" ? (
            <motion.div
              key="build"
              {...viewMotion}
              className="mx-auto max-w-4xl"
            >
              <div className="space-y-12 max-sm:mb-[calc(var(--mobile-nav-total)+1rem)]">
                {controller && (
                  <div className="space-y-8 md:space-y-10">
                    <div className="space-y-4">
                      <div className="type-meta flex items-center justify-between text-parichay-muted">
                        <div className="flex items-center gap-3">
                          <span className="text-parichay-text">
                            Section {controller.sectionIndex + 1}
                          </span>
                          <span aria-hidden="true" className="text-parichay-border/50">/</span>
                          <span>{controller.section?.title}</span>
                        </div>
                        <div className="flex items-center gap-4">
                          {hasManualContent && controller.nextUnansweredIndex >= 0 && (
                            <button
                              type="button"
                              onClick={controller.jumpToNextUnanswered}
                              className="type-caption inline-flex items-center gap-1.5 text-parichay-accent transition-colors hover:text-parichay-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-parichay-focus rounded-sm px-1"
                            >
                              <FastForward size={14} weight="light" />
                              <span>Next unanswered</span>
                            </button>
                          )}
                          <span className="font-mono tabular-nums">{controller.currentStepIndex + 1} / {controller.totalSteps}</span>
                        </div>
                      </div>

                      {controller.sectionsWithProgress.length > 1 && (
                        <nav
                          aria-label="Jump to section"
                          className="flex flex-wrap items-center gap-2 pt-1"
                        >
                          {controller.sectionsWithProgress.map((sec, idx) => (
                            <button
                              key={sec.id}
                              type="button"
                              onClick={() => controller.jumpToSection(sec.id)}
                              aria-current={sec.isCurrent ? "step" : undefined}
                              className={cn(
                                "type-caption min-h-9 rounded-sm border px-3 py-1 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-parichay-focus focus-visible:ring-offset-2",
                                sec.isCurrent
                                  ? "border-parichay-accent bg-parichay-accent-soft text-parichay-accent-text"
                                  : "border-parichay-border bg-parichay-surface text-parichay-muted hover:bg-parichay-control-hover hover:text-parichay-text"
                              )}
                            >
                              <span>
                                {String(idx + 1).padStart(2, "0")}. {sec.title}
                              </span>
                              <span aria-hidden="true" className="mx-1.5 text-parichay-border-strong">·</span>
                              <span className="font-mono tabular-nums">
                                {sec.answeredCount}/{sec.totalCount}
                              </span>
                            </button>
                          ))}
                        </nav>
                      )}
                    </div>

                    <AnimatePresence mode="wait">
                      <motion.div
                        key={controller.currentQuestion.id}
                        {...questionMotion}
                      >
                        <QuestionStep {...controller.getStepProps()} />
                      </motion.div>
                    </AnimatePresence>

                    <div className="pt-6 border-t border-parichay-border/60">
                      <DraftBackupControls
                        mode={manual.mode}
                        onExportJson={exportDraftJson}
                        onImportJson={importDraftJson}
                        onRestoredMode={handleRestoredMode}
                      />
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="artifact"
              {...viewMotion}
            >
              <Suspense fallback={<ArtifactFallback />}>
                <ArtifactStudio
                  manual={manual}
                  onRestoredMode={handleRestoredMode}
                />
              </Suspense>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}

function ManualRouteFallback({ label }: { label: string }) {
  return (
    <div className="min-h-[calc(100dvh-8rem)] bg-parichay-bg px-6 py-16 text-center">
      <p className="type-meta text-parichay-muted">{label}</p>
    </div>
  );
}

function ArtifactFallback() {
  return (
    <div className="min-h-80 rounded-lg border border-parichay-border bg-parichay-surface p-8">
      <p className="type-meta text-parichay-muted">Preparing your intro</p>
    </div>
  );
}
