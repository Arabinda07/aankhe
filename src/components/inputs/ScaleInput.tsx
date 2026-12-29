/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo } from "react";
import { choiceClassName, indicatorClassName } from "./shared";
import type { AnswerInputProps } from "./shared";

/** Labeled 1–5 scale with anchor text parsed from helperText. */
export function ScaleInput({ question, value, onChange, labelledBy, describedBy }: AnswerInputProps) {
  const numericValue = typeof value === "number" ? value : undefined;
  const min = question.min ?? 1;
  const max = question.max ?? 5;
  const values = useMemo(
    () => Array.from({ length: Math.max(1, max - min + 1) }, (_, index) => min + index),
    [max, min]
  );
  const anchors = parseScaleAnchors(question.helperText, min, max);

  return (
    <fieldset
      className="@container min-w-0"
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
    >
      <div className="grid gap-1 @min-[34rem]:grid-cols-5">
        {values.map((scaleValue) => {
          const checked = numericValue === scaleValue;
          const anchor = anchors[scaleValue];
          return (
            <label
              key={scaleValue}
              className={choiceClassName + " @min-[34rem]:flex-wrap @min-[34rem]:content-start gap-y-1"}
            >
              <input
                type="radio"
                name={`answer-${question.id}`}
                checked={checked}
                onChange={() => onChange(scaleValue)}
                className={indicatorClassName}
                aria-label={anchor ? `${scaleValue}: ${anchor}` : String(scaleValue)}
              />
              <span className="type-tabular" aria-hidden="true">{scaleValue}</span>
              <span className="type-caption @min-[34rem]:w-full text-parichay-muted" aria-hidden="true">
                {anchor || (scaleValue === min ? "Low" : scaleValue === max ? "High" : "\u00A0")}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function parseScaleAnchors(helperText: string | undefined, min: number, max: number): Record<number, string> {
  if (!helperText) return {};

  const anchors: Record<number, string> = {};
  const pattern = /(\d+)\s*=\s*([^,]+)/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(helperText)) !== null) {
    const scaleValue = Number(match[1]);
    if (scaleValue >= min && scaleValue <= max) {
      anchors[scaleValue] = match[2].trim();
    }
  }

  return anchors;
}
