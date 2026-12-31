/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import LZString from "lz-string";
import type { ManualState } from "./schemaTypes";
import { createShareSafeState } from "./visibilityPolicy";
import { parseManualState } from "./parseManualState";

const compactPrefix = "~1.";

function packState(state: ManualState) {
  const { mode, answers, answerNotes, visibilityByQuestion, updatedAt, artifactFormat, tone, onboarding } =
    createShareSafeState(state);
  // Keep durable question IDs so reordering the bank cannot change a saved link.
  const responses = Object.keys(visibilityByQuestion).map(id => answerNotes?.[id]
    ? [id, answers[id] ?? null, answerNotes[id]]
    : [id, answers[id]]);
  return [
    mode, updatedAt, responses, artifactFormat === "summary" ? 1 : 0, tone ?? null,
    onboarding ? [onboarding.depth, onboarding.recipient, onboarding.misunderstanding] : null,
  ];
}

function unpackState(raw: unknown) {
  if (!Array.isArray(raw) || raw.length !== 6) return null;
  const [mode, updatedAt, responses, format, tone, context] = raw;
  if (!Array.isArray(responses) || (format !== 0 && format !== 1)) return null;
  if (context !== null && (!Array.isArray(context) || context.length !== 3)) return null;

  const answers: Record<string, unknown> = Object.create(null);
  const answerNotes: Record<string, unknown> = Object.create(null);
  const visibilityByQuestion: Record<string, "share"> = Object.create(null);
  for (const response of responses) {
    if (!Array.isArray(response) || (response.length !== 2 && response.length !== 3)) return null;
    const [id, answer, note] = response;
    if (typeof id !== "string" || id in visibilityByQuestion || (answer === null && response.length === 2)) return null;
    if (answer !== null) answers[id] = answer;
    if (response.length === 3) answerNotes[id] = note;
    visibilityByQuestion[id] = "share";
  }

  return {
    mode, updatedAt, answers, answerNotes, visibilityByQuestion, tone: tone ?? undefined,
    artifactFormat: format === 1 ? "summary" : "full",
    onboarding: context === null ? undefined : { depth: context[0], recipient: context[1], misunderstanding: context[2] },
  };
}

export function encodeState(state: ManualState): string {
  try {
    return compactPrefix + LZString.compressToEncodedURIComponent(JSON.stringify(packState(state)));
  } catch (e) {
    console.error("Failed to encode state:", e);
    return "";
  }
}

export function decodeState(encoded: string): ManualState | null {
  try {
    if (encoded.length > 65536) return null;
    const compact = encoded.startsWith(compactPrefix);
    const payload = compact ? encoded.slice(compactPrefix.length) : encoded;
    if (!/^[A-Za-z0-9+$-]+$/.test(payload)) return null;
    const decompressed = LZString.decompressFromEncodedURIComponent(payload);
    if (!decompressed) return null;
    const raw: unknown = JSON.parse(decompressed);
    const parsed = parseManualState(compact ? unpackState(raw) : raw);
    return parsed && createShareSafeState(parsed);
  } catch {
    return null;
  }
}

export function writeStateToHash(state: ManualState) {
  const encoded = encodeState(state);
  if (!encoded || encoded.length > 65536) throw new Error("Could not sync this link");
  const hash = `#s=${encoded}`;
  if (window.location.hash === hash) return;
  window.history.replaceState(window.history.state, "", hash);
  if (window.location.hash !== hash) throw new Error("Browser ignored the address change");
}

export function clearStateFromHash() {
  if (!window.location.hash.startsWith("#s=")) return true;
  try {
    window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    return !window.location.hash.startsWith("#s=");
  } catch {
    // A browser history quota can block both the original write and cleanup.
    return false;
  }
}

export function generateSharedUrl(state: ManualState): string {
  const encoded = encodeState(state);
  if (!encoded || encoded.length > 65536) return "";
  return window.location.origin + window.location.pathname + `#s=${encoded}`;
}
