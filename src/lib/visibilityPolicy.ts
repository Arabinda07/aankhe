/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { answerValueIsPresent } from "./answerUiPolicy";
import { getModeConfigForDepth } from "./protocolManifest";
import type { ManualState, ManualViewMode, Question } from "./schemaTypes";
export type { ManualViewMode } from "./schemaTypes";

export function hasQuestionResponse(state: ManualState, id: string) {
  return answerValueIsPresent(state.answers[id]) || Boolean(state.answerNotes?.[id]?.trim());
}

function resolveVisibility(state: ManualState, question: Question) {
  return state.visibilityByQuestion[question.id] ?? question.defaultVisibility;
}

// The same ordered selection drives prose, recognition, exports and the URL payload.
export function selectManualQuestions(state: ManualState, viewMode: ManualViewMode): Question[] {
  const config = getModeConfigForDepth(state.mode, state.onboarding?.depth);
  const visible = config.questions.filter(question => {
    if (!hasQuestionResponse(state, question.id)) return false;
    const visibility = resolveVisibility(state, question);
    return visibility === "share" || (viewMode === "private" && visibility === "private");
  });
  const format = viewMode === "included" ? publicFormat(state) : state.artifactFormat;
  const sections = config.sections
    .filter(section => !state.excludedSections?.includes(section.id))
    .map(section => visible.filter(question => question.sectionId === section.id))
    .filter(questions => questions.length);
  return (format === "summary" ? sections.slice(0, 3) : sections).flat();
}

export function publicFormat(state: ManualState) {
  return state.artifactFormat === "private" ? state.lastPublicFormat ?? "summary" : state.artifactFormat ?? "full";
}

export interface VisibilityCounts {
  answeredCount: number;
  shareableCount: number;
  privateCount: number;
  hiddenCount: number;
  hasPrivateItems: boolean;
}

export function createVisibilityPolicy(state: ManualState) {
  const visibilityFor = (question: Question) => resolveVisibility(state, question);
  return {
    visibilityFor,
    getCounts() {
      const config = getModeConfigForDepth(state.mode, state.onboarding?.depth);
      const answered = config.questions.filter(q => hasQuestionResponse(state, q.id));
      const privateCount = answered.filter(q => visibilityFor(q) === "private").length;
      const shareableCount = selectManualQuestions(state, "included").length;
      return {
        answeredCount: answered.length,
        shareableCount,
        privateCount,
        hiddenCount: answered.length - privateCount - shareableCount,
        hasPrivateItems: privateCount > 0,
      };
    },
  };
}

export function createShareSafeState(state: ManualState): ManualState {
  const answers: ManualState["answers"] = {};
  const answerNotes: Record<string, string> = {};
  const visibilityByQuestion: ManualState["visibilityByQuestion"] = {};
  for (const { id } of selectManualQuestions(state, "included")) {
    if (answerValueIsPresent(state.answers[id])) answers[id] = state.answers[id];
    const note = state.answerNotes?.[id]?.trim();
    if (note) answerNotes[id] = note;
    visibilityByQuestion[id] = "share";
  }

  const { mode, onboarding, tone, updatedAt } = state;
  const artifactFormat = publicFormat(state);
  return {
    mode, answers, answerNotes, visibilityByQuestion, artifactFormat, tone, updatedAt,
    storageMode: "memory",
    onboarding: onboarding && {
      depth: onboarding.depth,
      recipient: onboarding.recipient,
      misunderstanding: artifactFormat === "summary" ? "" : onboarding.misunderstanding,
    },
  };
}
