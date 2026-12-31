/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { ModeId } from "./schemaTypes";

export function shareMessageForMode(mode: ModeId): string {
  if (mode === "work") return "Here’s a note about working with me.";
  if (mode === "talk") return "I wrote this down so I could say it more clearly.";
  if (mode === "us") return "I wrote this for us. I’d like to know how you see it too.";
  return "This was easier to write than to say.";
}

export function sharePayload(mode: ModeId, sharedUrl: string) {
  const text = shareMessageForMode(mode);
  return { text, url: sharedUrl, combined: `${text}\n${sharedUrl}` };
}

export function whatsappShareUrl(mode: ModeId, sharedUrl: string) {
  return `https://wa.me/?text=${encodeURIComponent(sharePayload(mode, sharedUrl).combined)}`;
}

export function canNativeShare() {
  return typeof navigator !== "undefined" && typeof navigator.share === "function";
}
