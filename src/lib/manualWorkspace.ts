/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type {
  ArtifactFormat,
  ComposedManual,
  ManualState,
  ModeConfig,
  ModeId,
  OnboardingContext,
  Question,
  StorageMode,
  TonePreference,
  Visibility,
} from "./schemaTypes";
import { getModeConfigForDepth } from "./protocolManifest";
import { composeManual as buildComposedManual, type ManualComposeOptions } from "./manualComposer";
import { generateSharedUrl } from "./stateCompression";
import { parseManualState, isSupportedManualMode } from "./parseManualState";
export { isSupportedManualMode } from "./parseManualState";
import { publicFormat, hasQuestionResponse, createVisibilityPolicy, type VisibilityCounts } from "./visibilityPolicy";

export type ManualAnswer = ManualState["answers"][string];

export interface ManualWorkspace extends ManualWorkspaceActions {
  excludedSections: string[];
  artifactFormat: ArtifactFormat;
  publicFormat: "summary" | "full";
  tone: TonePreference;
  hasResponse: (id: string) => boolean;
  hasLocalOnlyContent: boolean;
  mode: ModeId;
  storageMode: StorageMode;
  onboarding?: OnboardingContext;
  config: ModeConfig;
  visibilityCounts: VisibilityCounts;
  getAnswer: (questionId: string) => ManualAnswer | undefined;
  getAnswerNote: (questionId: string) => string;
  getVisibility: (question: Question) => Visibility;
  composeManual: (options?: ManualComposeOptions) => ComposedManual;
  getShareUrl: () => string;
}

export interface ManualWorkspaceActions {
  updateExcludedSections: (ids: string[]) => void;
  updateAnswer: (questionId: string, value: ManualAnswer) => void;
  clearAnswer: (questionId: string) => void;
  updateAnswerNote: (questionId: string, note: string) => void;
  updateVisibility: (questionId: string, visibility: Visibility) => void;
  updateArtifactFormat: (format: ArtifactFormat) => void;
  updateTone: (tone: TonePreference) => void;
  updateDepth: (depth: OnboardingContext["depth"]) => void;
  setStorageMode: (storageMode: StorageMode) => void;
  exportDraftJson?: () => string;
  importDraftJson?: (rawJson: string) => { ok: boolean; mode?: ModeId; error?: string };
}

export function createDefaultManualState(
  mode: ModeId = "me",
  storageMode: StorageMode = "memory",
  onboarding?: OnboardingContext
): ManualState {
  return {
    mode,
    answers: {},
    answerNotes: {},
    excludedSections: [],
    visibilityByQuestion: {},
    storageMode,
    onboarding,
    artifactFormat: defaultArtifactFormat(onboarding),
    tone: "default",
    updatedAt: new Date().toISOString(),
  };
}

export function serializeManualStateBackup(state: ManualState): string {
  const payload = {
    schema: "parichay.manual.v1",
    exportedAt: new Date().toISOString(),
    state: { ...state, storageMode: "memory" },
  };
  return JSON.stringify(payload, null, 2);
}

export function parseManualStateBackup(
  rawJson: string
): { ok: boolean; state?: ManualState; error?: string } {
  try {
    const parsed = JSON.parse(rawJson);
    if (parsed?.schema !== undefined && parsed.schema !== "parichay.manual.v1") {
      return { ok: false, error: "This draft uses an unsupported file format." };
    }
    const state = parseManualState(parsed?.schema === undefined ? parsed : parsed.state);
    return state ? { ok: true, state } : { ok: false, error: "Choose a valid Parichay intro draft." };
  } catch {
    return { ok: false, error: "Could not read this file. Choose a valid .json intro draft." };
  }
}

export function createManualWorkspace(
  state: ManualState,
  routeMode: string | undefined,
  actions: ManualWorkspaceActions
): ManualWorkspace | null {
  if (!isSupportedManualMode(routeMode) || state.mode !== routeMode) return null;
  const config = getModeConfigForDepth(routeMode, state.onboarding?.depth || "manual");
  const visibilityPolicy = createVisibilityPolicy(state);

  const visibilityCounts = visibilityPolicy.getCounts();
  return {
    ...actions,
    excludedSections: state.excludedSections ?? [],
    publicFormat: publicFormat(state),
    artifactFormat: state.artifactFormat ?? "full",
    tone: state.tone ?? "default",
    hasResponse: (id) => hasQuestionResponse(state, id),
    hasLocalOnlyContent: visibilityCounts.answeredCount > visibilityCounts.shareableCount,
    mode: state.mode,
    storageMode: state.storageMode,
    onboarding: state.onboarding,
    config,
    visibilityCounts,
    getAnswer: (questionId) => state.answers[questionId],
    getAnswerNote: (questionId) => state.answerNotes?.[questionId] || "",
    getVisibility: visibilityPolicy.visibilityFor,
    composeManual: (options) => buildComposedManual(state, options),
    getShareUrl: () => generateSharedUrl(state),
    exportDraftJson: actions.exportDraftJson ?? (() => serializeManualStateBackup(state)),
  };
}

export function defaultArtifactFormat(onboarding?: OnboardingContext): ArtifactFormat {
  return onboarding?.depth === "note" ? "summary" : "full";
}
