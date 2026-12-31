/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LockKey } from "@phosphor-icons/react/dist/csr/LockKey";
import type { ComposedManual } from "../lib/schemaTypes";
import { BrandIllustration } from "./BrandIllustration";

interface ManualPreviewProps {
  manual: ComposedManual;
  titleLevel?: 1 | 2 | 3;
}

export function ManualPreview({ manual, titleLevel = 3 }: ManualPreviewProps) {
  const Title = titleLevel === 1 ? "h1" : titleLevel === 2 ? "h2" : "h3";
  const Heading = titleLevel === 1 ? "h2" : titleLevel === 2 ? "h3" : "h4";
  const date = new Date(manual.updatedAt);

  return (
    <article data-mode={manual.mode} className="manual-preview-shell text-parichay-text">
      <Title className="type-artifact-title">{manual.title}</Title>
      <div className="type-meta mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-parichay-muted">
        <span>For {manual.audience}</span>
        <span aria-hidden="true">·</span>
        <time dateTime={manual.updatedAt}>
          {date.toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" })}
        </time>
        {manual.artifactFormat === "private" && (
          <span className="text-parichay-private">Private copy</span>
        )}
      </div>

      {manual.sections.map(section => (
        <section key={section.id} className="mt-8">
          <div className="mb-3">
            <Heading className="type-artifact-heading">{section.title}</Heading>
          </div>
          <div className="space-y-4">
            {section.details.map((detail, i) => (
              <p key={i} className="type-artifact-prose whitespace-pre-line">
                {detail.isPrivate && (
                  <span className="type-caption mb-1 flex items-center gap-1.5 text-parichay-private">
                    <LockKey size={16} aria-hidden="true" />Private answer
                  </span>
                )}
                {detail.text}
              </p>
            ))}
          </div>
        </section>
      ))}

      {manual.recognitionSummaries.map(summary => (
        <p key={summary} className="type-artifact-prose mt-10">{summary}</p>
      ))}

      {manual.sections.length === 0 && (
        <div className="mt-8 space-y-4">
          <BrandIllustration name="blank-artifact" className="h-24 w-auto" />
          <p className="type-artifact-prose text-parichay-muted">
            There’s nothing in this version yet. Check which sections and answers you’ve included.
          </p>
        </div>
      )}

      <p className="type-caption mt-10 text-parichay-muted">Made with Parichay.</p>
    </article>
  );
}
