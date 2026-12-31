/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ArrowRight } from "@phosphor-icons/react/dist/csr/ArrowRight";
import type React from "react";
import { useRef } from "react";
import { ModeId, OnboardingContext } from "../lib/schemaTypes";
import { defaultOnboardingForMode } from "../lib/onboarding";

interface SwitchboardSetupProps {
  children: React.ReactNode;
  onStart: (mode: ModeId, onboarding?: OnboardingContext) => void;
  onManualIntentPreload: () => void;
}

const inkPaths = {
  work: "M2 19V5h7l2 3h11v11z M2 10h20",
  me: "M2 5h20v14H2z M2 5l10 8L22 5 M2 19l6-6m8 0 6 6",
  talk: "M2 4h14v10H8l-4 3v-3H2z M16 9h6v10h-2v2l-4-2h-6v-5 M6 9h6",
  us: "M12 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M1 20a7 7 0 0 1 14 0 M15 4a4 4 0 0 1 0 8 M16 13a7 7 0 0 1 7 7",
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
  { label: "Someone close", description: "A friend, partner or relative", mode: "me" },
  { label: "Two of us", description: "Something to agree on together", mode: "us" },
  { label: "Hard conversation", description: "A note before you talk", mode: "talk" },
  { label: "Work", description: "A teammate or client", mode: "work" },
];

export function SwitchboardSetup({ children, onStart, onManualIntentPreload }: SwitchboardSetupProps) {
  const audience = useRef<HTMLButtonElement>(null);

  return (
    <>
      {children}
      <section id="onboarding" tabIndex={-1} aria-labelledby="setup-question" className="home-choose scroll-mt-6">
        <h2 id="setup-question">Who’s your intro for?</h2>
        <p className="text-parichay-muted">Three questions. You choose what to share.</p>
        <div className="home-choices">
          {RECIPIENTS.map((item, index) => (
            <button key={item.mode} type="button" ref={index === 0 ? audience : null}
              onFocus={onManualIntentPreload}
              onPointerEnter={onManualIntentPreload}
              onClick={() => {
                onManualIntentPreload();
                onStart(item.mode, defaultOnboardingForMode(item.mode));
              }}>
              <InkIcon name={item.mode} />
              <span>{item.label} <ArrowRight size={18} aria-hidden="true" /></span>
              <small className="text-parichay-muted">{item.description}</small>
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
