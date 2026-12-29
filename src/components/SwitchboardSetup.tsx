/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CheckCircle } from "@phosphor-icons/react/dist/csr/CheckCircle";
import type React from "react";
import { useLayoutEffect, useRef, useState } from "react";
import { ManualDepth, ModeId, OnboardingContext } from "../lib/schemaTypes";
import { cn } from "../lib/utils";
import { SoftButton } from "./SoftButton";

interface SwitchboardSetupProps {
  onStart: (mode: ModeId, onboarding?: OnboardingContext) => void;
  onManualIntentPreload: () => void;
}

const inkPaths = {
  work: "M2 19V5h7l2 3h11v11z M2 10h20",
  me: "M2 5h20v14H2z M2 5l10 8L22 5 M2 19l6-6m8 0 6 6",
  talk: "M2 4h14v10H8l-4 3v-3H2z M16 9h6v10h-2v2l-4-2h-6v-5 M6 9h6",
  us: "M12 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M1 20a7 7 0 0 1 14 0 M15 4a4 4 0 0 1 0 8 M16 13a7 7 0 0 1 7 7",
  note: "M5 3h14v13l-5 5H5z M14 21v-5h5 M9 8h6 M9 12h4",
  manual: "M4 3h16v18H4z M8 3v18 M12 8h5 M12 12h3",
  deep: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14 M16 5v6l1.5-1 1.5 1V5",
};

function InkIcon({ name }: { name: keyof typeof inkPaths }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <path d={inkPaths[name]} />
    </svg>
  );
}

interface RecipientOption {
  label: string;
  description: string;
  mode: ModeId;
}

const RECIPIENTS: RecipientOption[] = [
  { label: "Work", description: "For someone you work with, like a teammate or client.", mode: "work" },
  { label: "Someone close", description: "For a friend, partner or family member.", mode: "me" },
  { label: "Hard conversation", description: "For something you’d like to say before you talk.", mode: "talk" },
  { label: "Two of us", description: "For things you’d like to agree on together.", mode: "us" },
];

const MISREAD_TOPICS = [
  "how I communicate",
  "how I work best",
  "what I need when stressed",
  "how I show care",
  "what gets misread",
  "what helps us get along",
];

const DEPTHS: Array<{ id: ManualDepth; label: string; description: string }> = [
  { id: "note", label: "Quick intro", description: "5 questions" },
  { id: "manual", label: "Standard intro", description: "12 questions" },
  { id: "deep", label: "Deeper intro", description: "36 questions" },
];

export function SwitchboardSetup({ onStart, onManualIntentPreload }: SwitchboardSetupProps) {
  const [recipient, setRecipient] = useState(RECIPIENTS[0]);
  const [misunderstanding, setMisunderstanding] = useState(MISREAD_TOPICS[0]);
  const [depth, setDepth] = useState<ManualDepth>("manual");
  const [step, setStep] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const previousStep = useRef(step);

  useLayoutEffect(() => {
    if (previousStep.current === step) return;
    previousStep.current = step;
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [step]);

  function advance() {
    if (step < 2) {
      setStep(step + 1);
      return;
    }
    onManualIntentPreload();
    onStart(recipient.mode, { recipient: recipient.label.toLowerCase(), misunderstanding, depth });
  }

  return (
    <aside id="onboarding" aria-label="Intro setup" tabIndex={-1} className="scroll-mt-6 space-y-3">
      <p className="type-meta tabular-nums text-parichay-muted">Step {step + 1} / 3</p>
      <h2 ref={heading} id="setup-question" tabIndex={-1} className="type-question-builder scroll-mt-16 text-parichay-heading">
        {["Who is this for?", "What should they understand?", "How many questions would you like?"][step]}
      </h2>
      <div key={step} role="radiogroup" aria-labelledby="setup-question" className="space-y-1">
        {step === 0 && RECIPIENTS.map(item => (
          <Choice key={item.mode} label={item.label} description={item.description} icon={<InkIcon name={item.mode} />}
            checked={recipient === item} onChange={() => setRecipient(item)} />
        ))}
        {step === 1 && MISREAD_TOPICS.map(topic => (
          <Choice key={topic} label={topic}
            checked={misunderstanding === topic} onChange={() => setMisunderstanding(topic)} />
        ))}
        {step === 2 && DEPTHS.map(item => (
          <Choice key={item.id} label={item.label} description={item.description} icon={<InkIcon name={item.id} />}
            checked={depth === item.id} onChange={() => setDepth(item.id)} />
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        {step > 0 && (
          <button
            type="button"
            onClick={() => setStep(step - 1)}
            className="type-ui-label min-h-11 py-2 text-parichay-muted hover:text-parichay-text focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            Back
          </button>
        )}
        <SoftButton
          size="md"
          onClick={advance}
          onFocus={onManualIntentPreload}
          onPointerEnter={onManualIntentPreload}
          onTouchStart={onManualIntentPreload}
          forward
          className="ml-auto w-48 max-w-full gap-1.5 px-3"
        >
          {step < 2 ? "Continue" : "Start the questions"}
        </SoftButton>
      </div>
    </aside>
  );
}

interface ChoiceProps {
  label: string;
  description?: string;
  icon?: React.ReactNode;
  checked: boolean;
  onChange: () => void;
}

function Choice({ label, description, icon, checked, onChange }: ChoiceProps) {
  return (
    <label className="relative flex min-h-11 cursor-pointer items-center justify-between gap-4 py-2 hover:text-parichay-accent has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-parichay-focus">
      <input
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        type="radio"
        name="setup-choice"
        value={label}
        checked={checked}
        onChange={onChange}
      />
      <span>
        <span className={cn("type-ui-label flex items-center gap-2", checked && "text-parichay-accent")}>
          {label}
          {checked && <CheckCircle size={16} weight="fill" className="shrink-0" aria-hidden="true" />}
        </span>
        {description && <span className="type-caption mt-1 block text-parichay-muted">{description}</span>}
      </span>
      {icon && <span aria-hidden="true" className={checked ? "text-parichay-accent" : "text-parichay-muted"}>{icon}</span>}
    </label>
  );
}
