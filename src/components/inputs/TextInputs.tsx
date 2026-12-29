/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { AnswerInputProps } from "./shared";

/** Single-line text input — warm paper writing surface. */
export function ShortTextInput({ value, onChange, labelledBy, describedBy }: AnswerInputProps) {
  return (
    <input
      type="text"
      value={typeof value === "string" ? value : ""}
      onChange={(e) => onChange(e.target.value)}
      className="type-answer-field scroll-my-6 w-full rounded-sm border border-parichay-border-strong bg-parichay-paper p-3 text-parichay-text transition-colors placeholder:text-parichay-muted focus:border-parichay-accent focus:outline-none focus-visible:ring-1 focus-visible:ring-parichay-focus"
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
    />
  );
}

/** Multi-line text input for longer free-text answers. */
export function TextareaInput({ value, onChange, labelledBy, describedBy }: AnswerInputProps) {
  return (
    <textarea
      value={typeof value === "string" ? value : ""}
      onChange={(e) => onChange(e.target.value)}
      rows={4}
      className="type-answer-field scroll-my-6 w-full resize-none rounded-sm border border-parichay-border-strong bg-parichay-paper p-3 text-parichay-text transition-colors placeholder:text-parichay-muted focus:border-parichay-accent focus:outline-none focus-visible:ring-1 focus-visible:ring-parichay-focus"
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
    />
  );
}
