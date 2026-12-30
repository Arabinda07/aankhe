/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { lazy, Suspense, useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import { ArrowUpRight } from "@phosphor-icons/react/dist/csr/ArrowUpRight";
import type { ModeId, OnboardingContext } from "../lib/schemaTypes";
import { SwitchboardSetup } from "./SwitchboardSetup";

declare const __SAMPLE_EXCERPT__: string;
const [situation, request] = __SAMPLE_EXCERPT__.split(/(?<=it helps if you )/);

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

  const back = useRef<HTMLButtonElement>(null);
  const homeScroll = useRef<number | null>(null);

  useLayoutEffect(() => {
    if (homeScroll.current === null) return;
    if (expanded) {
      window.scrollTo(0, 0);
      back.current?.focus({ preventScroll: true });
    } else {
      window.scrollTo(0, homeScroll.current);
      trigger.current?.focus({ preventScroll: true });
      trigger.current?.scrollIntoView({ block: "nearest" });
    }
  }, [expanded]);

  return (
    <div className="reader-gutter">
      <div className="workspace home-layout" hidden={expanded}>
        <SwitchboardSetup {...props}>
          <div className="home-opener">
            <h1>{situation}<em className="text-parichay-accent">{request}</em></h1>
            <div className="postbox" aria-hidden="true" />
            <div className="home-source text-parichay-muted">
              For someone close
              <button
                type="button"
                ref={trigger}
                onFocus={preloadSample}
                onPointerEnter={preloadSample}
                onClick={() => {
                  homeScroll.current = window.scrollY;
                  setExpanded(true);
                }}
                className="flex min-h-11 items-center gap-2 text-left font-medium text-parichay-accent"
              >
                Read the sample
                <ArrowUpRight size={18} aria-hidden="true" />
              </button>
            </div>
          </div>
        </SwitchboardSetup>
      </div>
      {expanded && (
        <section id="sample-intro" aria-label="Sample intro" className="letter-tools">
          <button type="button" ref={back} onClick={() => setExpanded(false)}
            className="flex min-h-11 items-center gap-2 text-left text-parichay-accent">
            <ArrowLeft size={18} aria-hidden="true" /> Back to setup
          </button>
          <Suspense fallback={<p className="w-full" role="status">Loading sample…</p>}>
            <SampleIntroShowcase />
          </Suspense>
        </section>
      )}
    </div>
  );
}
