/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { ModeId, OnboardingContext } from "./schemaTypes";

const RECIPIENT_BY_MODE: Record<ModeId, string> = {
  work: "work",
  me: "someone close",
  talk: "hard conversation",
  us: "two of us",
};

export function defaultOnboardingForMode(mode: ModeId): OnboardingContext {
  return {
    recipient: RECIPIENT_BY_MODE[mode],
    misunderstanding: "",
    depth: "short",
  };
}
