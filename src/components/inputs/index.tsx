/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { getAnswerComponentForQuestion } from "../../lib/answerUiPolicy";
import type { AnswerInputProps } from "./shared";
import { ShortTextInput, TextareaInput } from "./TextInputs";
import { RadioCardsInput, MultiSelectCardsInput } from "./ChoiceInputs";
import { ScaleInput } from "./ScaleInput";

// Re-export shared types for consumers
export type { AnswerValue, AnswerInputProps } from "./shared";

export function AnswerInput(props: AnswerInputProps) {
  const component = getAnswerComponentForQuestion(props.question);

  switch (component) {
    case "shortText":
      return <ShortTextInput {...props} />;
    case "textarea":
      return <TextareaInput {...props} />;
    case "radioCards":
      return <RadioCardsInput {...props} />;
    case "multiSelectCards":
      return <MultiSelectCardsInput {...props} />;
    case "labeledScale":
      return <ScaleInput {...props} />;
    default:
      return null;
  }
}
