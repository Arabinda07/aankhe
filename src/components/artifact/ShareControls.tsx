/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useState } from "react";
import { Check } from "@phosphor-icons/react/dist/csr/Check";
import { Copy } from "@phosphor-icons/react/dist/csr/Copy";
import { WarningCircle } from "@phosphor-icons/react/dist/csr/WarningCircle";
import { Disclosure } from "./VisibilityControls";
import { QRCodeSVG } from "qrcode.react";
import { ModeId } from "../../lib/schemaTypes";
import { getURLSizeCategory } from "../../lib/urlSize";
import { SoftButton } from "../SoftButton";
import { cn } from "../../lib/utils";

interface ShareControlsProps {
  mode?: ModeId;
  sharedUrl: string;

  copiedMessage: string;
  failedCopy: string;

  onCopyMessage: (message: string) => void;
}

interface MessageOpener {
  id: string;
  label: string;
  text: string;
}

function getMessageOpeners(mode: ModeId = "me"): MessageOpener[] {
  if (mode === "work") {
    return [
      {
        id: "practical",
        label: "Practical",
        text: "Here’s a note about working with me.",
      },
      {
        id: "kickoff",
        label: "New project",
        text: "As we get started, I wanted to share how I work.",
      },
      {
        id: "brief",
        label: "Short",
        text: "A little about how I work.",
      },
    ];
  }

  if (mode === "talk") {
    return [
      {
        id: "gentle",
        label: "Gentle start",
        text: "I wrote this down so I could say it more clearly.",
      },
      {
        id: "clear",
        label: "Clear & calm",
        text: "Here’s what I’d like to talk about.",
      },
      {
        id: "unhurried",
        label: "No rush",
        text: "I wrote this before we talk. There’s no rush to reply.",
      },
    ];
  }

  if (mode === "us") {
    return [
      {
        id: "shared",
        label: "For both of us",
        text: "I wrote this for us. I’d like to know how you see it too.",
      },
      {
        id: "warm",
        label: "Warm",
        text: "I’ve been thinking about us and wanted to share this with you.",
      },
      {
        id: "direct",
        label: "Direct",
        text: "Here’s a note for the two of us.",
      },
    ];
  }

  return [
    {
      id: "warm",
      label: "Warm",
      text: "I wrote down a few things I’d like you to know about me.",
    },
    {
      id: "low_pressure",
      label: "Low-pressure",
      text: "Here’s a little about me, whenever you have a moment.",
    },
    {
      id: "direct",
      label: "Direct",
      text: "Here’s my intro.",
    },
  ];
}

export function ShareControls({
  mode = "me",
  sharedUrl,

  copiedMessage,
  failedCopy,

  onCopyMessage,
}: ShareControlsProps) {
  const openers = useMemo(() => getMessageOpeners(mode), [mode]);
  const [selectedOpenerId, setSelectedOpenerId] = useState<string>(openers[0]?.id || "warm");
  const size = getURLSizeCategory(sharedUrl);
  const activeOpener = openers.find((item) => item.id === selectedOpenerId) || openers[0];
  const message = `${activeOpener.text}\n${sharedUrl}`;

  return (
    <>
      {size !== "safe" && (
        <div className="type-caption flex gap-3 rounded-sm border border-parichay-danger/25 bg-parichay-danger-soft p-3 text-parichay-danger">
          <WarningCircle size={20} className="shrink-0 text-parichay-danger" aria-hidden="true" />
          <p>
            {size === "excessive" ? "This link is too long for a QR code." : "Some apps may cut off this link."} You can save an image or PDF instead.
          </p>
        </div>
      )}

      <Disclosure label="Show QR code" disabled={size === "excessive"}>
        <QRCodeSVG value={sharedUrl} size={240} level="M" marginSize={4}
          role="img" aria-label="Intro QR code" className="h-auto max-w-full" />
        <p className="type-caption mt-2 text-parichay-muted">Scan to open this intro on another device.</p>
      </Disclosure>
      <Disclosure label="Add a message">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Message opener style">
          {openers.map((opener) => {
            const active = activeOpener.id === opener.id;
            return (
              <button
                key={opener.id}
                type="button"
                onClick={() => setSelectedOpenerId(opener.id)}
                aria-pressed={active}
                className={cn(
                  "type-caption min-h-11 rounded-sm border px-3 py-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-parichay-focus focus-visible:ring-offset-2",
                  active
                    ? "border-parichay-accent bg-parichay-accent-soft text-parichay-accent-text"
                    : "border-parichay-border bg-parichay-control text-parichay-text hover:bg-parichay-control-hover"
                )}
              >
                {opener.label}
              </button>
            );
          })}
        </div>

        <div className="py-4">
          <p className="type-artifact-prose text-parichay-text">
            “{activeOpener.text}”
          </p>
        </div>

        <SoftButton
          variant="secondary"
          className="w-full gap-2"
          onClick={() => onCopyMessage(message)}
        >
          {copiedMessage === message ? (
            <>
              <Check size={18} className="text-parichay-accent" aria-hidden="true" />
              <span>Copied message and link</span>
            </>
          ) : (
            <>
              <Copy size={18} aria-hidden="true" />
              <span>Copy message + link</span>
            </>
          )}
        </SoftButton>
      </Disclosure>
      {failedCopy && (
        <label className="type-caption block space-y-2 text-parichay-danger">
          <span role="alert">Copy failed. Select the text below and copy it manually.</span>
          <textarea
            autoFocus
            readOnly
            value={failedCopy}
            rows={4}
            onFocus={(event) => event.target.select()}
            className="block w-full rounded-sm border border-parichay-border p-2 font-mono text-parichay-text"
          />
        </label>
      )}
    </>
  );
}
