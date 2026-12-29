/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * QuestionStep — page-level orchestrator for a single question.
 *
 * Responsibilities:
 *   - Render the question label and helper text
 *   - Delegate answer rendering to `AnswerInput` (from `inputs/`)
 *   - Manage nuance (note) disclosure
 *   - Manage per-question visibility controls
 *   - Handle sensitive skip actions
 *   - Render navigation (back / skip / continue)
 */

import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { CaretLeft } from "@phosphor-icons/react/dist/csr/CaretLeft";
import { Eye } from "@phosphor-icons/react/dist/csr/Eye";
import { EyeSlash } from "@phosphor-icons/react/dist/csr/EyeSlash";
import { LockKey } from "@phosphor-icons/react/dist/csr/LockKey";
import { CheckCircle } from "@phosphor-icons/react/dist/csr/CheckCircle";
import * as RadioGroup from "@radix-ui/react-radio-group";
import { answerValueIsPresent, getSensitiveSkipAction } from "../lib/answerUiPolicy";
import type { Question, Visibility } from "../lib/schemaTypes";
import { cn } from "../lib/utils";
import { SoftButton } from "./SoftButton";
import { AnswerInput } from "./inputs";
import type { AnswerValue } from "./inputs";

// Re-export AnswerInput for consumers that imported it from QuestionStep
export { AnswerInput } from "./inputs";

interface QuestionStepProps {
  question: Question;
  value: AnswerValue;
  onChange: (val: string | string[] | number) => void;
  note: string;
  onNoteChange: (note: string) => void;
  visibility: Visibility;
  onVisibilityChange: (vis: Visibility) => void;
  onNext: () => void;
  onBack?: () => void;
  onSensitiveSkip: (action: { shouldClearAnswer: boolean, visibility: Visibility }) => void;
  isFirst: boolean;
  isLast: boolean;
}

export function QuestionStep({
  question,
  value,
  onChange,
  note,
  onNoteChange,
  visibility,
  onVisibilityChange,
  onNext,
  onBack,
  onSensitiveSkip,
  isFirst,
  isLast
}: QuestionStepProps) {
  const prompt = useRef<HTMLHeadingElement>(null);
  const questionLabelId = `question-${question.id}-label`;
  const helperTextId = question.helperText ? `question-${question.id}-helper` : undefined;
  const visibilityDescriptionId = `question-${question.id}-visibility-description`;
  const hasAnswer = answerValueIsPresent(value);
  const hasNote = note.trim().length > 0;
  const showAnswerDetails = hasAnswer || hasNote;
  const [isNuanceOpen, setIsNuanceOpen] = useState(hasNote);
  const [isVisibilityOpen, setIsVisibilityOpen] = useState(false);
  const visibilityLabel = getVisibilityLabel(visibility);
  const visibilityIcon = getVisibilityIcon(visibility);

  useLayoutEffect(() => {
    prompt.current?.focus({ preventScroll: true });
  }, []);

  const handleSensitiveSkip = (reason: "doesNotFit" | "notReady") => {
    const action = getSensitiveSkipAction(reason);
    onSensitiveSkip(action);
  };

  return (
    <div className="space-y-5 md:space-y-6">
      <div className="space-y-3">
        <h1 ref={prompt} tabIndex={-1} id={questionLabelId} className="type-question-builder text-parichay-heading focus:outline-none">
          {question.label}
        </h1>
        {question.helperText && (
          <p id={helperTextId} className="type-caption text-parichay-muted">
            {question.helperText}
          </p>
        )}
      </div>

      <div className="py-1">
        <AnswerInput
          question={question}
          value={value}
          onChange={onChange}
          labelledBy={questionLabelId}
          describedBy={helperTextId}
        />
      </div>

      {showAnswerDetails && (
        <div className="space-y-3">
          <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-3">
            <p className="type-caption flex items-center gap-2 text-parichay-text">
              {visibilityIcon}
              <span>
                Visibility: <span className="font-semibold">{visibilityLabel}</span>
              </span>
            </p>
            <button
              type="button"
              onClick={() => setIsVisibilityOpen((current) => !current)}
              aria-expanded={isVisibilityOpen}
              aria-controls={isVisibilityOpen ? `${question.id}-visibility-panel` : undefined}
              className="type-ui-label min-h-11 px-2 py-2 text-parichay-muted transition-colors hover:text-parichay-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-parichay-focus focus-visible:ring-offset-2"
            >
              Change
            </button>
          </div>

          <p role="status" className="type-caption text-parichay-muted">
            {visibility === "share" ? "Share includes it in selected sections." :
              visibility === "private" ? "Private keeps it out of links and public exports." :
              "Hide leaves it out of every intro."}
          </p>
          {isVisibilityOpen && (
            <div id={`${question.id}-visibility-panel`} className="space-y-3">
              <VisibilityControl
                questionId={question.id}
                visibility={visibility}
                onVisibilityChange={onVisibilityChange}
                describedBy={visibilityDescriptionId}
              />
              <details className="group">
                <summary className="type-caption min-h-11 cursor-pointer py-2 text-parichay-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-parichay-focus focus-visible:ring-offset-2">
                  Who can see this answer?
                </summary>
                <p id={visibilityDescriptionId} className="type-caption pb-2 text-parichay-muted">
                  Share includes it in selected sections. Private keeps it out of links and public exports. Hide leaves it out of every intro. A draft backup keeps all three.
                </p>
              </details>
            </div>
          )}
        </div>
      )}

      {isNuanceOpen ? (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label htmlFor={`${question.id}-note`} className="type-caption block text-parichay-text font-semibold">
              Note (optional)
            </label>
            <button
              type="button"
              onClick={() => setIsNuanceOpen(false)}
              className="type-caption min-h-11 px-2 py-2 text-parichay-muted transition-colors hover:text-parichay-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-parichay-focus focus-visible:ring-offset-2"
            >
              Collapse
            </button>
          </div>
          <p id="note-visibility" className="type-caption text-parichay-muted">Your note has the same visibility as this answer.</p>
          <textarea
            autoFocus
            id={`${question.id}-note`}
            value={note}
            onChange={(event) => onNoteChange(event.target.value)}
            rows={2}
            aria-describedby="note-visibility"
            className="type-answer-field w-full resize-none rounded-sm border border-parichay-border-strong bg-parichay-paper p-3 text-parichay-text placeholder:text-parichay-muted transition-all duration-200 ease-[var(--ease-out-expo)] focus:border-parichay-accent focus:outline-none focus-visible:ring-1 focus-visible:ring-parichay-focus"
          />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsNuanceOpen(true)}
          className="type-caption min-h-11 px-1 py-2 text-parichay-muted transition-colors hover:text-parichay-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-parichay-focus focus-visible:ring-offset-2"
        >
          {hasNote ? "Edit note" : "Add a note"}
        </button>
      )}

      {showAnswerDetails && <p id="clear-warning" className="type-caption text-parichay-muted">Either choice clears your answer and note.</p>}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <button
          type="button"
          onClick={() => handleSensitiveSkip("doesNotFit")}
          aria-describedby={showAnswerDetails ? `${questionLabelId} clear-warning` : questionLabelId}
          className="type-caption min-h-11 px-1 py-2 text-parichay-muted transition-colors hover:text-parichay-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-parichay-focus focus-visible:ring-offset-2"
        >
          Doesn’t apply
        </button>
        <button
          type="button"
          onClick={() => handleSensitiveSkip("notReady")}
          aria-describedby={showAnswerDetails ? `${questionLabelId} clear-warning` : questionLabelId}
          className="type-caption min-h-11 px-1 py-2 text-parichay-muted transition-colors hover:text-parichay-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-parichay-focus focus-visible:ring-offset-2"
        >
          Not ready yet
        </button>
      </div>

      <div className="flex flex-col-reverse sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-2 md:pt-4">
        <div className="flex w-full flex-wrap sm:w-auto justify-between gap-3 sm:contents">
          {!isFirst && (
            <button
              type="button"
              onClick={onBack}
              className="type-ui-label flex-1 sm:flex-none inline-flex min-h-11 items-center justify-center gap-2 px-3 py-2 text-parichay-muted transition-colors hover:text-parichay-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-parichay-focus focus-visible:ring-offset-2"
            >
              <CaretLeft size={16} aria-hidden="true" />
              Previous
            </button>
          )}
          <button
            type="button"
            onClick={onNext}
            className="type-ui-label flex-1 sm:flex-none inline-flex min-h-11 items-center justify-center px-3 py-2 text-parichay-muted transition-colors hover:text-parichay-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-parichay-focus focus-visible:ring-offset-2"
          >
            Skip
          </button>
        </div>
        <SoftButton
          className="sm:ml-auto min-h-11 w-full sm:w-auto sm:min-w-36"
          forward
          onClick={onNext}
          disabled={!showAnswerDetails}
          variant="primary"
        >
          {isLast ? "Review intro" : "Continue"}
        </SoftButton>
      </div>
    </div>
  );
}

function getVisibilityLabel(visibility: Visibility): string {
  if (visibility === "private") return "Private";
  if (visibility === "hide") return "Hide";
  return "Share";
}

function getVisibilityIcon(visibility: Visibility): ReactNode {
  if (visibility === "private") return <LockKey size={16} aria-hidden="true" />;
  if (visibility === "hide") return <EyeSlash size={16} aria-hidden="true" />;
  return <Eye size={16} aria-hidden="true" />;
}

// ── Visibility sub-components (stay here — they're QuestionStep-specific) ──

function VisibilityControl({
  questionId,
  visibility,
  onVisibilityChange,
  describedBy,
}: {
  questionId: string;
  visibility: Visibility;
  onVisibilityChange: (visibility: Visibility) => void;
  describedBy?: string;
}) {
  return (
    <div className="space-y-3">
      <p className="type-ui-label text-parichay-text" id={`${questionId}-visibility-label`}>Visibility</p>
      <RadioGroup.Root
        aria-labelledby={`${questionId}-visibility-label`}
        aria-describedby={describedBy}
        value={visibility}
        onValueChange={(value) => onVisibilityChange(value as Visibility)}
        className="flex w-full flex-wrap gap-x-3 sm:w-fit"
      >
        <VisibilityOption
          value="share"
          active={visibility === "share"}
          icon={
            <span className={cn("transition-transform duration-200 ease-[var(--ease-out-expo)]", visibility === "share" ? "scale-110" : "scale-100")}>
              <Eye size={16} weight={visibility === "share" ? "fill" : "regular"} aria-hidden="true" />
            </span>
          }
          label="Share"
        />
        <VisibilityOption
          value="private"
          active={visibility === "private"}
          icon={
            <span className={cn("transition-transform duration-200 ease-[var(--ease-out-expo)]", visibility === "private" ? "scale-110" : "scale-100")}>
              <LockKey size={16} weight={visibility === "private" ? "fill" : "regular"} aria-hidden="true" />
            </span>
          }
          label="Private"
        />
        <VisibilityOption
          value="hide"
          active={visibility === "hide"}
          icon={
            <span className={cn("transition-transform duration-200 ease-[var(--ease-out-expo)]", visibility === "hide" ? "scale-110" : "scale-100")}>
              <EyeSlash size={16} weight={visibility === "hide" ? "fill" : "regular"} aria-hidden="true" />
            </span>
          }
          label="Hide"
        />
      </RadioGroup.Root>
    </div>
  );
}

function VisibilityOption({
  value,
  active,
  icon,
  label,
}: {
  value: Visibility;
  active: boolean;
  icon: ReactNode;
  label: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const transition = prefersReducedMotion ? { duration: 0 } : { duration: 0.2, ease: [0.16, 1, 0.3, 1] as const };

  return (
    <RadioGroup.Item
      value={value}
      className={cn(
        "type-ui-label min-h-11 flex cursor-pointer items-center justify-center gap-2 rounded-sm border border-transparent py-1.5 transition-all sm:flex-none",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-parichay-focus focus-visible:ring-offset-2",
        active
          ? "text-parichay-accent"
          : "text-parichay-muted hover:bg-parichay-control-hover hover:text-parichay-text"
      )}
    >
      <span className="flex items-center gap-2">
        {icon}
        {label}
        {active && <span className="sr-only"> (Selected)</span>}
      </span>
      <AnimatePresence>
        {active && (
          <motion.span
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.5, opacity: 0 }}
            transition={transition}
            className="flex items-center ml-1"
          >
            <CheckCircle size={14} weight="fill" aria-hidden="true" />
          </motion.span>
        )}
      </AnimatePresence>
    </RadioGroup.Item>
  );
}
