/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useState } from "react";
import { Check } from "@phosphor-icons/react/dist/csr/Check";
import { Copy } from "@phosphor-icons/react/dist/csr/Copy";
import { EnvelopeSimple } from "@phosphor-icons/react/dist/csr/EnvelopeSimple";
import { QrCode } from "@phosphor-icons/react/dist/csr/QrCode";
import { WarningCircle } from "@phosphor-icons/react/dist/csr/WarningCircle";
import * as Popover from "@radix-ui/react-popover";
import * as Tooltip from "@radix-ui/react-tooltip";
import { QRCodeSVG } from "qrcode.react";
import { ModeId } from "../../lib/schemaTypes";
import { getURLSizeCategory } from "../../lib/urlSize";
import { SoftButton } from "../SoftButton";
import { cn } from "../../lib/utils";

interface ShareControlsProps {
  mode?: ModeId;
  sharedUrl: string;
  copied: boolean;
  copiedMessage: string;
  failedCopy: string;
  onCopyLink: () => void;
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
        text: "I put together a short intro page on how I focus, communicate, and handle feedback so we do not have to guess:",
      },
      {
        id: "kickoff",
        label: "New project",
        text: "Before we dive in, here is a quick note on how I work best and what helps things move smoothly:",
      },
      {
        id: "brief",
        label: "Short",
        text: "Here is a short working manual with the useful context on how to collaborate with me:",
      },
    ];
  }

  if (mode === "talk") {
    return [
      {
        id: "gentle",
        label: "Gentle start",
        text: "I care about how we talk this through. I wrote a short note with the context I want to bring so nothing gets misread:",
      },
      {
        id: "clear",
        label: "Clear & calm",
        text: "Before we talk, here is a short note on what I am hoping for and what I want to make sure does not get lost:",
      },
      {
        id: "unhurried",
        label: "No rush",
        text: "No need to reply right away—I wrote down a little context so we have a calmer starting point when we talk:",
      },
    ];
  }

  if (mode === "us") {
    return [
      {
        id: "shared",
        label: "For both of us",
        text: "I started a short shared note on our rhythm, what gets misread, and what helps us reconnect faster:",
      },
      {
        id: "warm",
        label: "Warm",
        text: "Made a small page for the two of us so we do not have to keep explaining the same things from scratch:",
      },
      {
        id: "direct",
        label: "Direct",
        text: "Here is the shared context note we talked about—only the included parts are in this link:",
      },
    ];
  }

  return [
    {
      id: "warm",
      label: "Warm",
      text: "I made a short intro page on how I communicate and what gets misread sometimes, so you do not have to guess:",
    },
    {
      id: "low_pressure",
      label: "Low-pressure",
      text: "Instead of sending a wall of text, I put the useful version of how I operate into a short page for you:",
    },
    {
      id: "direct",
      label: "Direct",
      text: "Here is a quick intro to how I communicate, recharge, and handle stress when things get busy:",
    },
  ];
}

export function ShareControls({
  mode = "me",
  sharedUrl,
  copied,
  copiedMessage,
  failedCopy,
  onCopyLink,
  onCopyMessage,
}: ShareControlsProps) {
  const [isQrOpen, setIsQrOpen] = useState(false);
  const openers = useMemo(() => getMessageOpeners(mode), [mode]);
  const [selectedOpenerId, setSelectedOpenerId] = useState<string>(openers[0]?.id || "warm");
  const size = getURLSizeCategory(sharedUrl);
  const activeOpener = openers.find((item) => item.id === selectedOpenerId) || openers[0];
  const message = `${activeOpener.text}\n${sharedUrl}`;

  return (
    <div className="min-w-0 bg-parichay-surface p-6 space-y-8 rounded-lg border border-parichay-border shadow-sm sm:p-8">
      <h3 className="type-panel-title text-parichay-heading flex items-center gap-2">
        <EnvelopeSimple size={20} className="text-parichay-accent" weight="light" />
        Share link
      </h3>

      <div className="space-y-6">
        <div className="flex min-w-0 items-center gap-2 p-2 bg-parichay-control-selected rounded-sm border border-parichay-border">
          <input
            readOnly
            aria-label="Included link"
            value={sharedUrl}
            onFocus={(event) => event.target.select()}
            className="type-caption min-w-0 flex-1 pl-2 font-mono text-parichay-muted"
          />
          <Tooltip.Provider delayDuration={250}>
            <Tooltip.Root>
              <Tooltip.Trigger asChild>
                <button
                  type="button"
                  onClick={onCopyLink}
                  aria-label={copied ? "Link copied" : "Copy share link"}
                  className="min-h-11 min-w-11 p-2 bg-parichay-control rounded-sm shadow-sm hover:bg-parichay-control-hover transition-colors text-parichay-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-parichay-focus focus-visible:ring-offset-2"
                >
                  {copied ? <Check size={20} className="text-parichay-accent" weight="light" /> : <Copy size={20} weight="light" />}
                </button>
              </Tooltip.Trigger>
              <Tooltip.Portal>
                <Tooltip.Content
                  sideOffset={8}
                  className="type-caption rounded-sm border border-parichay-border bg-parichay-surface px-3 py-2 text-parichay-text shadow-sm"
                >
                  {copied ? "Copied" : "Copy included link"}
                  <Tooltip.Arrow className="fill-parichay-surface" />
                </Tooltip.Content>
              </Tooltip.Portal>
            </Tooltip.Root>
          </Tooltip.Provider>
        </div>
        {size !== "safe" && (
          <div className="type-caption flex gap-3 rounded-sm border border-parichay-danger/25 bg-parichay-danger-soft p-3 text-parichay-danger">
            <WarningCircle size={20} className="shrink-0 text-parichay-danger" weight="light" />
            <p>
              {size === "excessive" ? "This link is too long for a QR code." : "This URL is long."} Saving an image or PDF may be more reliable in older apps.
            </p>
          </div>
        )}

        <div className="pt-2 space-y-4">
          <Popover.Root open={size !== "excessive" && isQrOpen} onOpenChange={setIsQrOpen}>
            <Popover.Trigger asChild>
              <SoftButton
                variant="secondary"
                className="w-full gap-2 bg-parichay-control-selected text-parichay-text border-parichay-border"
                disabled={size === "excessive"}
              >
                <QrCode size={20} weight="light" />
                {isQrOpen ? "Hide QR code" : "Show QR code"}
              </SoftButton>
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Content
                aria-label="Intro QR code"
                sideOffset={12}
                collisionPadding={16}
                align="center"
                className="z-50 flex w-[min(calc(100vw-2rem),20rem)] max-w-[calc(100vw-2rem)] flex-col items-center gap-4 rounded-sm border border-parichay-paper-border bg-parichay-paper p-5 shadow-sm sm:p-6"
              >
                {size !== "excessive" && (
                  <QRCodeSVG value={sharedUrl} size={240} level="M" marginSize={4} className="h-auto max-w-full" />
                )}
                <p className="type-caption max-w-56 text-center text-parichay-muted">
                  Scan to open this intro on another device.
                </p>
                <Popover.Arrow className="fill-parichay-paper" />
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>
        </div>
      </div>

      <div className="border-t border-parichay-border pt-6 space-y-4">
        <div className="space-y-1">
          <h4 className="type-ui-label text-parichay-heading">Send with a short message</h4>
          <p className="type-caption text-parichay-muted">
            Pair the link with a plain-language note so it lands naturally.
          </p>
        </div>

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
                  "type-caption min-h-10 rounded-sm border px-3 py-1.5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-parichay-focus focus-visible:ring-offset-2",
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

        <div className="rounded-sm border border-parichay-paper-border bg-parichay-paper p-4">
          <p className="type-artifact-prose text-sm text-parichay-text">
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
              <Check size={18} weight="light" className="text-parichay-accent" />
              <span>Copied message and link</span>
            </>
          ) : (
            <>
              <Copy size={18} weight="light" />
              <span>Copy message + link</span>
            </>
          )}
        </SoftButton>
      </div>
      {failedCopy && (
        <label className="type-caption block space-y-2 text-parichay-danger">
          <span role="alert">Copy failed. Select the text below and copy it manually.</span>
          <textarea
            readOnly
            value={failedCopy}
            rows={4}
            onFocus={(event) => event.target.select()}
            className="block w-full rounded-sm border border-parichay-border p-2 font-mono text-parichay-text"
          />
        </label>
      )}
    </div>
  );
}
