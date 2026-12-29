/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { getOptionLabel, getOptionValue } from "../../lib/protocolManifest";
import type { AnswerInputProps } from "./shared";
import { choiceClassName, indicatorClassName, ChoiceFieldset } from "./shared";

function ChoiceRows({ question, value, onChange, labelledBy, describedBy }: AnswerInputProps) {
  const multiple = question.type === "multiSelect";
  const selected = Array.isArray(value) ? value : [];

  return (
    <ChoiceFieldset labelledBy={labelledBy} describedBy={describedBy}>
      {question.options?.map(option => {
        const id = getOptionValue(option);
        const checked = multiple ? selected.includes(id) : value === id;
        return (
          <label key={id} className={choiceClassName}>
            <input
              type={multiple ? "checkbox" : "radio"}
              name={labelledBy}
              className={indicatorClassName}
              checked={checked}
              onChange={() => {
                if (!multiple) onChange(id);
                else onChange(checked ? selected.filter(item => item !== id) : [...selected, id]);
              }}
            />
            <span>{getOptionLabel(option)}</span>
          </label>
        );
      })}
    </ChoiceFieldset>
  );
}

export { ChoiceRows as RadioCardsInput, ChoiceRows as MultiSelectCardsInput };
