/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useLayoutEffect, useRef, useState } from "react";
import { Eye } from "@phosphor-icons/react/dist/csr/Eye";
import { EyeSlash } from "@phosphor-icons/react/dist/csr/EyeSlash";
import { LockKey } from "@phosphor-icons/react/dist/csr/LockKey";
import { PencilSimple } from "@phosphor-icons/react/dist/csr/PencilSimple";
import type { ManualWorkspace } from "../../lib/manualWorkspace";
import type { Question, Visibility } from "../../lib/schemaTypes";
import { findQuestionOption, getOptionLabel } from "../../lib/protocolManifest";
import { AnswerInput, VisibilityControl } from "../QuestionStep";

interface AnswerReviewProps {
  workspace: ManualWorkspace;
}

const VISIBILITY_GROUPS: Array<{
  id: Visibility;
  title: string;
  description: string;
}> = [
  {
    id: "share",
    title: "Marked Share",
    description: "Only answers in the selected sections and format appear in shared links.",
  },
  {
    id: "private",
    title: "Private",
    description: "Only a local Private copy can include these answers.",
  },
  {
    id: "hide",
    title: "Omitted",
    description: "These answers do not appear in preview, share, or export.",
  },
];

export function AnswerReview({ workspace }: AnswerReviewProps) {
  // Pin each editor until Done so a visibility change cannot unmount a focused input.
  const [editing, setEditing] = useState<Record<string, Visibility>>({});
  const restoreFocus = useRef<string | null>(null);

  useLayoutEffect(() => {
    if (!restoreFocus.current) return;
    (document.getElementById(restoreFocus.current) ?? document.getElementById("answer-review-trigger"))?.focus();
    restoreFocus.current = null;
  }, [editing]);
  const answeredQuestions = workspace.config.questions.filter(({ id }) =>
    editing[id] || workspace.hasResponse(id)
  );

  return (
    <section id="answer-review-panel">
      {answeredQuestions.length === 0 ? (
        <p className="type-body text-parichay-muted">
          Go back to your answers to add one.
        </p>
      ) : (
        <div className="space-y-6">
          {VISIBILITY_GROUPS.map((group) => {
            const groupQuestions = answeredQuestions.filter((question) =>
              (editing[question.id] ?? workspace.getVisibility(question)) === group.id
            );
            if (!groupQuestions.length) return null;
            return (
              <div key={group.id} className="space-y-3">
                <div>
                  <h3 className="type-reading-heading">{group.title}</h3>
                  <p className="type-caption text-parichay-muted">{group.description}</p>
                </div>
                <div className="space-y-6">
                  {groupQuestions.map(question => (
                    <ReviewAnswer
                      key={question.id}
                      question={question}
                      workspace={workspace}
                      isEditing={Boolean(editing[question.id])}
                      onToggleEdit={() => {
                        const next = { ...editing };
                        if (next[question.id]) {
                          delete next[question.id];
                          restoreFocus.current = `edit-${question.id}`;
                        } else {
                          next[question.id] = group.id;
                        }
                        setEditing(next);
                      }}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function focusAnswer(editor: HTMLDivElement | null) {
  if (!editor) return;
  const selected = editor.querySelector<HTMLInputElement>("input[type=radio]:checked");
  (selected ?? editor.querySelector<HTMLElement>("input, textarea, button"))?.focus();
}

function ReviewAnswer({
  question,
  workspace,
  isEditing,
  onToggleEdit,
}: {
  question: Question;
  workspace: ManualWorkspace;
  isEditing: boolean;
  onToggleEdit: () => void;
}) {
  const value = workspace.getAnswer(question.id);
  const note = workspace.getAnswerNote(question.id);
  const visibility = workspace.getVisibility(question);
  const labelId = `review-${question.id}-label`;
  const helperId = question.helperText ? `review-${question.id}-helper` : undefined;

  return (
    <article className="space-y-2 [overflow-wrap:anywhere]">
      <div className="space-y-1">
        <h4 id={labelId} className="type-caption text-parichay-muted">
          {question.label}
        </h4>
        {question.helperText && (
          <p id={helperId} className="type-caption text-parichay-muted">
            {question.helperText}
          </p>
        )}
      </div>

      {isEditing ? (
        <div ref={focusAnswer} className="space-y-4">
          <AnswerInput
            question={question}
            value={value}
            onChange={(nextValue) => workspace.updateAnswer(question.id, nextValue)}
            labelledBy={labelId}
            describedBy={helperId}
          />
          <textarea
            value={note}
            onChange={(event) => workspace.updateAnswerNote(question.id, event.target.value)}
            rows={2}
            placeholder="Optional note"
            className="type-answer-field w-full resize-y rounded-sm border border-parichay-border-strong bg-parichay-paper-muted p-4 text-parichay-text placeholder:text-parichay-muted transition-colors focus:border-parichay-accent focus:outline-none focus-visible:ring-1 focus-visible:ring-parichay-focus"
            aria-label={`Optional note for ${question.label}`}
          />
          <VisibilityControl
            questionId={question.id}
            visibility={visibility}
            onVisibilityChange={(nextVisibility) => workspace.updateVisibility(question.id, nextVisibility)}
          />
        </div>
      ) : (
        <div className="space-y-3">
          {value !== undefined && <p className="type-artifact-prose whitespace-pre-line">{formatAnswer(value, question)}</p>}
          {note && <p className="type-artifact-prose whitespace-pre-line text-parichay-muted">Note: {note}</p>}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-x-5">
        {!isEditing && <VisibilityBadge visibility={visibility} />}
        <button
          type="button"
          id={`edit-${question.id}`}
          onClick={onToggleEdit}
          className="type-ui-label flex min-h-11 items-center gap-2 text-parichay-accent"
          aria-label={`${isEditing ? "Done" : "Edit answer"} ${question.label}`}
          aria-expanded={isEditing}
        >
          <PencilSimple size={16} aria-hidden="true" />
          {isEditing ? "Done" : "Edit answer"}
        </button>
      </div>
    </article>
  );
}

function VisibilityBadge({ visibility }: { visibility: Visibility }) {
  const details = {
    share: { label: "Share", icon: <Eye size={16} aria-hidden="true" /> },
    private: { label: "Private", icon: <LockKey size={16} aria-hidden="true" /> },
    hide: { label: "Omitted", icon: <EyeSlash size={16} aria-hidden="true" /> },
  }[visibility];

  return (
    <span className="type-caption inline-flex items-center gap-2 text-parichay-muted">
      {details.icon}
      {details.label}
    </span>
  );
}

function formatAnswer(value: unknown, question?: Question): string {
  if (Array.isArray(value)) {
    return value.map((item) => formatAnswer(item, question)).join(", ");
  }

  const stringValue = String(value);
  const option = question ? findQuestionOption(question, stringValue) : undefined;
  return option ? getOptionLabel(option) : stringValue;
}
