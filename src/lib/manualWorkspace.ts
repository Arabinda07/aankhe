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
import { createVisibilityPolicy, type VisibilityCounts } from "./visibilityPolicy";

export type ManualAnswer = ManualState["answers"][string];

export interface ManualWorkspace {
  mode: ModeId;
  storageMode: StorageMode;
  config: ModeConfig;
  visibilityCounts: VisibilityCounts;
  getAnswer: (questionId: string) => ManualAnswer | undefined;
  getAnswerNote: (questionId: string) => string;
  getVisibility: (question: Question) => Visibility;
  composeManual: (options?: ManualComposeOptions) => ComposedManual;
  getShareUrl: () => string;
  activate: () => void;
  updateAnswer: (questionId: string, value: ManualAnswer) => void;
  clearAnswer: (questionId: string) => void;
  updateAnswerNote: (questionId: string, note: string) => void;
  updateVisibility: (questionId: string, visibility: Visibility) => void;
  updateArtifactFormat: (format: ArtifactFormat) => void;
  updateTone: (tone: TonePreference) => void;
  setStorageMode: (storageMode: StorageMode) => void;
  exportDraftJson?: () => string;
  importDraftJson?: (rawJson: string) => { ok: boolean; mode?: ModeId; error?: string };
}

export interface ManualWorkspaceActions {
  activate: (mode: ModeId) => void;
  updateAnswer: (questionId: string, value: ManualAnswer) => void;
  clearAnswer: (questionId: string) => void;
  updateAnswerNote: (questionId: string, note: string) => void;
  updateVisibility: (questionId: string, visibility: Visibility) => void;
  updateArtifactFormat: (format: ArtifactFormat) => void;
  updateTone: (tone: TonePreference) => void;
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
    visibilityByQuestion: {},
    storageMode,
    onboarding,
    artifactFormat: defaultArtifactFormat(onboarding),
    tone: "default",
    updatedAt: new Date().toISOString(),
  };
}

export function isSupportedManualMode(mode: string | undefined): mode is ModeId {
  return mode === "me" || mode === "work" || mode === "talk" || mode === "us";
}

export function serializeManualStateBackup(state: ManualState): string {
  const payload = {
    schema: "parichay.manual.v1",
    exportedAt: new Date().toISOString(),
    state: {
      mode: state.mode,
      answers: state.answers || {},
      answerNotes: state.answerNotes || {},
      visibilityByQuestion: state.visibilityByQuestion || {},
      storageMode: "memory" as StorageMode,
      onboarding: state.onboarding,
      artifactFormat: state.artifactFormat || "full",
      tone: state.tone || "default",
      updatedAt: state.updatedAt || new Date().toISOString(),
    },
  };
  return JSON.stringify(payload, null, 2);
}

export function parseManualStateBackup(
  rawJson: string
): { ok: boolean; state?: ManualState; error?: string } {
  try {
    const parsed = JSON.parse(rawJson);
    const candidate = parsed?.state && typeof parsed.state === "object" ? parsed.state : parsed;

    if (!candidate || typeof candidate !== "object") {
      return { ok: false, error: "This file does not contain a valid Parichay intro draft." };
    }

    if (!isSupportedManualMode(candidate.mode)) {
      return { ok: false, error: "This file has an unrecognized intro mode." };
    }

    if (!candidate.answers || typeof candidate.answers !== "object" || Array.isArray(candidate.answers)) {
      return { ok: false, error: "This file is missing valid answer data." };
    }

    if (
      !candidate.visibilityByQuestion ||
      typeof candidate.visibilityByQuestion !== "object" ||
      Array.isArray(candidate.visibilityByQuestion)
    ) {
      return { ok: false, error: "This file is missing visibility settings." };
    }

    const restored: ManualState = {
      mode: candidate.mode,
      answers: candidate.answers,
      answerNotes:
        candidate.answerNotes && typeof candidate.answerNotes === "object" && !Array.isArray(candidate.answerNotes)
          ? candidate.answerNotes
          : {},
      visibilityByQuestion: candidate.visibilityByQuestion,
      storageMode: candidate.storageMode === "url" ? "url" : "memory",
      onboarding:
        candidate.onboarding && typeof candidate.onboarding === "object"
          ? candidate.onboarding
          : undefined,
      artifactFormat:
        candidate.artifactFormat === "summary" ||
        candidate.artifactFormat === "private" ||
        candidate.artifactFormat === "full"
          ? candidate.artifactFormat
          : "full",
      tone:
        candidate.tone === "warmer" ||
        candidate.tone === "direct" ||
        candidate.tone === "softer" ||
        candidate.tone === "shorter" ||
        candidate.tone === "professional"
          ? candidate.tone
          : "default",
      updatedAt: typeof candidate.updatedAt === "string" ? candidate.updatedAt : new Date().toISOString(),
    };

    return { ok: true, state: restored };
  } catch {
    return { ok: false, error: "Could not read this file. Choose a valid .json intro draft." };
  }
}

export function createManualWorkspace(
  state: ManualState,
  routeMode: string | undefined,
  actions: ManualWorkspaceActions
): ManualWorkspace | null {
  if (!isSupportedManualMode(routeMode)) return null;

  const workingState =
    state.mode === routeMode
      ? state
      : createDefaultManualState(routeMode, state.storageMode);
  const config = getModeConfigForDepth(routeMode, workingState.onboarding?.depth || "manual");
  const visibilityPolicy = createVisibilityPolicy(workingState);

  return {
    mode: workingState.mode,
    storageMode: workingState.storageMode,
    config,
    visibilityCounts: visibilityPolicy.getCounts(),
    getAnswer: (questionId) => workingState.answers[questionId],
    getAnswerNote: (questionId) => workingState.answerNotes?.[questionId] || "",
    getVisibility: visibilityPolicy.visibilityFor,
    composeManual: (options) => buildComposedManual(workingState, options),
    getShareUrl: () => generateSharedUrl(workingState),
    activate: () => {
      if (state.mode !== routeMode) {
        actions.activate(routeMode);
      }
    },
    updateAnswer: actions.updateAnswer,
    clearAnswer: actions.clearAnswer,
    updateAnswerNote: actions.updateAnswerNote,
    updateVisibility: actions.updateVisibility,
    updateArtifactFormat: actions.updateArtifactFormat,
    updateTone: actions.updateTone,
    setStorageMode: actions.setStorageMode,
    exportDraftJson: actions.exportDraftJson ?? (() => serializeManualStateBackup(workingState)),
    importDraftJson: actions.importDraftJson,
  };
}

export function defaultArtifactFormat(onboarding?: OnboardingContext): ArtifactFormat {
  if (!onboarding) return "full";
  if (onboarding.depth === "note") return "summary";
  if (
    onboarding.recipient.includes("work") ||
    onboarding.recipient.includes("manager") ||
    onboarding.recipient.includes("teammate")
  ) {
    return "full";
  }

  return "full";
}
