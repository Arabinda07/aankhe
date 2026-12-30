/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { ReactNode } from "react";
import { ArrowRight } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { Link } from "react-router-dom";

declare const __SAMPLE_EXCERPT__: string;

export function PrivacyPage() {
  return (
    <InfoShell title="Privacy" lead="Parichay works in your browser without an account. It doesn’t upload your answers.">
      <section className="space-y-3">
        <h2 className="type-reading-heading">Before you refresh or close this tab</h2>
        <p>In Memory Mode, the default, refreshing or closing this tab clears your draft.</p>
        <p>In URL Mode, only included answers from your public version go into the address bar. Refreshing restores only what’s in that link. Your browser may keep it in your history.</p>
      </section>

      <section className="space-y-3">
        <h2 className="type-reading-heading">When you send a link</h2>
        <p>Anyone with the link can read that version and forward it. Later edits won’t change a link you’ve already sent. Copying a link doesn’t turn on URL Mode.</p>
      </section>

      <section className="space-y-3">
        <h2 className="type-reading-heading">When you download a draft backup</h2>
        <p>The JSON file saves every answer on your device, including private and omitted answers. Keep it somewhere only you can access. Restore it in Parichay to continue writing.</p>
      </section>

      <VisibilityRules />
    </InfoShell>
  );
}

const questions = [
  ["Do I need to answer every question?", "No. Skip any question. To come back after closing the tab, download a draft backup first."],
  ["Can I write an intro for work or someone close?", "Yes. Choose who will read it. A work intro might cover feedback and meetings. For a friend, you might describe what helps when you’re upset."],
  ["Is this a personality test?", "No. Parichay uses your answers to write your intro. It doesn’t score or diagnose you."],
  ["Can I change my mind about sharing?", "You can change which answers to include in Review sharing. If you’ve already sent a link, anyone with it can still read that version."],
];

export function HowItWorksPage() {
  return (
    <InfoShell title="How it works" lead="Answer a few questions and Parichay turns your words into a short intro. You choose what someone else can read.">
      <figure>
        <figcaption className="type-caption mb-2 text-parichay-muted">An example for someone close</figcaption>
        <blockquote className="type-artifact-prose">“{__SAMPLE_EXCERPT__}”</blockquote>
      </figure>

      <section className="space-y-3">
        <h2 className="type-reading-heading">Write your intro</h2>
        <ol className="list-decimal space-y-2 pl-5">
          <li>Choose who the intro is for.</li>
          <li>Answer the questions that matter to you.</li>
          <li>Preview your intro and review what to include.</li>
          <li>Send a link or save an image or PDF.</li>
        </ol>
      </section>

      <VisibilityRules />

      <section>
        <h2 className="type-reading-heading mb-2">Common questions</h2>
        {questions.map(([question, answer]) => (
          <details key={question}>
            <summary className="type-choice min-h-11 cursor-pointer py-3 focus-visible:outline-2 focus-visible:outline-offset-2">{question}</summary>
            <p className="pb-4 text-parichay-muted">{answer}</p>
          </details>
        ))}
      </section>

      <Link to="/#onboarding" className="inline-flex min-h-12 items-center gap-3 font-semibold text-parichay-accent hover:text-parichay-text">
        Create your intro <ArrowRight size={20} aria-hidden="true" />
      </Link>
    </InfoShell>
  );
}

function VisibilityRules() {
  return (
    <section className="space-y-3">
      <h2 className="type-reading-heading">What each answer setting means</h2>
      <p><strong>Share</strong> means the answer can be included in your intro, links, QR codes and public exports. Your choice of sections and format determines what appears.</p>
      <p><strong className="text-parichay-private">Private</strong> keeps the answer out of links and public exports. Choose Private copy to include it in an image or PDF on your device.</p>
      <p><strong>Hide</strong> means the answer is omitted from previews, links, images and PDFs. A draft backup still includes it.</p>
    </section>
  );
}

function InfoShell({ title, lead, children }: { title: string; lead: string; children: ReactNode }) {
  return (
    <div className="reader-gutter">
      <article className="info-page reading-column type-body space-y-8 pt-8 text-parichay-text sm:pt-12">
        <header className="space-y-3">
          <h1 className="type-serif-title-page text-parichay-heading">{title}</h1>
          <p className="text-parichay-muted">{lead}</p>
        </header>
        {children}
      </article>
    </div>
  );
}
