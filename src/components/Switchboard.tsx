/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { lazy, Suspense, useRef, useState } from "react";
import { CaretDown } from "@phosphor-icons/react/dist/csr/CaretDown";
import type { ModeId, OnboardingContext } from "../lib/schemaTypes";
import { SwitchboardSetup } from "./SwitchboardSetup";

declare const __SAMPLE_EXCERPT__: string;

const loadSample = () => import("./SampleIntroShowcase");
const SampleIntroShowcase = lazy(() => loadSample().then(module => ({ default: module.SampleIntroShowcase })));

function preloadSample() {
  void loadSample().catch(() => {}); // Retry on expansion.
}

interface SwitchboardProps {
  onStart: (mode: ModeId, onboarding?: OnboardingContext) => void;
  onManualIntentPreload: () => void;
}

export function Switchboard(props: SwitchboardProps) {
  const [expanded, setExpanded] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  function collapse() {
    setExpanded(false);
    trigger.current?.focus({ preventScroll: true });
    trigger.current?.scrollIntoView({ block: "start" });
  }

  return (
    <div className="reader-gutter">
      <div className="reading-column pt-8 sm:pt-12">
        <h1 className="type-serif-title text-parichay-heading">Your Story, Always Ready.</h1>
        <p className="type-lead mt-3 text-parichay-muted">
          Write a short intro about how you work or what helps you feel understood. You choose what to share.
        </p>
        <div className="mt-6 mb-8">
          <button
            type="button"
            ref={trigger}
            aria-expanded={expanded}
            aria-controls="sample-intro"
            onFocus={preloadSample}
            onPointerEnter={preloadSample}
            onClick={() => setExpanded(!expanded)}
            className="type-ui-label inline-flex min-h-11 scroll-mt-6 items-center gap-2 text-parichay-accent focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            Sample intro
            <CaretDown size={16} className={expanded ? "rotate-180" : ""} aria-hidden="true" />
          </button>
          <div id="sample-intro" hidden={!expanded}>
            {expanded && (
              <Suspense fallback={<p role="status">Preparing your intro</p>}>
                <SampleIntroShowcase />
                <button type="button" onClick={collapse} className="type-ui-label mt-4 min-h-11 text-parichay-accent">
                  Close sample
                </button>
              </Suspense>
            )}
          </div>
          {!expanded && (
            <figure>
              <figcaption className="type-caption mb-1 text-parichay-muted">For someone close</figcaption>
              <blockquote className="type-artifact-prose">“{__SAMPLE_EXCERPT__}”</blockquote>
            </figure>
          )}
        </div>
        <SwitchboardSetup {...props} />
      </div>
    </div>
  );
}
