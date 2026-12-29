/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { Question, Visibility } from "./schemaTypes";

export type AnswerComponent =
  | "radioCards"
  | "multiSelectCards"
  | "labeledScale"
  | "shortText"
  | "textarea";

export interface SensitiveSkipAction {
  visibility: Visibility;
  shouldClearAnswer: boolean;
}

export function getAnswerComponentForQuestion(question: Question): AnswerComponent {
  const componentByType: Record<Question["type"], AnswerComponent> = {
    select: "radioCards",
    multiSelect: "multiSelectCards",
    pairedChoice: "radioCards",
    scale: "labeledScale",
    text: "shortText",
    textarea: "textarea",
  };

  return componentByType[question.type];
}

export function getSensitiveSkipAction(reason: "notReady" | "doesNotFit"): SensitiveSkipAction {
  return {
    visibility: reason === "notReady" ? "private" : "hide",
    shouldClearAnswer: true,
  };
}

export function answerValueIsPresent(value: unknown): boolean {
  if (value === undefined || value === null) {
    return false;
  }

  if (typeof value === "string") {
    return value.trim().length > 0;
  }

  if (Array.isArray(value)) {
    return value.length > 0;
  }

  return true;
}
