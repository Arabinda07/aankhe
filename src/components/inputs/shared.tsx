/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Shared types for answer input components.
 */

import type { Question } from "../../lib/schemaTypes";
import type { ReactNode } from "react";

export type AnswerValue = string | string[] | number | undefined;

export interface AnswerInputProps {
  question: Question;
  value: AnswerValue;
  onChange: (value: string | string[] | number) => void;
  labelledBy: string;
  describedBy?: string;
}

export const choiceGridClassName = "grid min-w-0 gap-1";

export const choiceClassName = "type-choice flex w-full min-h-11 cursor-pointer items-center gap-3 py-2 text-left hover:text-parichay-accent has-[:checked]:text-parichay-accent has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-parichay-focus";

export const indicatorClassName = "size-5 shrink-0 cursor-pointer accent-parichay-accent";

export function ChoiceFieldset({
  labelledBy,
  describedBy,
  children,
}: {
  labelledBy: string;
  describedBy?: string;
  children: ReactNode;
}) {
  return (
    <fieldset
      className={choiceGridClassName}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
    >
      {children}
    </fieldset>
  );
}
