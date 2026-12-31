import { useLayoutEffect, useState } from "react";
import { answerValueIsPresent } from "../lib/answerUiPolicy";
import {
  createManualWorkspace, parseManualStateBackup, type ManualWorkspaceActions,
} from "../lib/manualWorkspace";
import { clearStateFromHash, writeStateToHash } from "../lib/stateCompression";
import { publicFormat } from "../lib/visibilityPolicy";
import type { ManualState } from "../lib/schemaTypes";
export type { ManualWorkspace } from "../lib/manualWorkspace";

export function shouldShowHashRestoreError(hash: string | undefined, saved: ManualState | null) {
  return Boolean(hash?.startsWith("#s=") && !saved);
}

export function useManualState(initial: ManualState, restore: (draft: ManualState) => void) {
  const [state, setState] = useState(initial);
  const [syncError, setSyncError] = useState(false);

  function clearAddress() {
    setSyncError(!clearStateFromHash());
  }

  // Commit privacy changes before the browser paints. No delayed writes can outlive this route.
  useLayoutEffect(() => {
    if (state.storageMode !== "url") return;
    try {
      writeStateToHash(state);
      setSyncError(false);
    } catch {
      setSyncError(true);
      setState(prev => ({ ...prev, storageMode: "memory" }));
      clearStateFromHash();
    }
  }, [state]);

  function update(change: (prev: ManualState) => Partial<ManualState>) {
    const updatedAt = new Date().toISOString();
    setState(prev => ({ ...prev, ...change(prev), updatedAt }));
  }

  const actions: ManualWorkspaceActions = {
    updateAnswer(id, value) {
      update(prev => {
        const answers = { ...prev.answers };
        if (answerValueIsPresent(value)) answers[id] = value;
        else delete answers[id];
        return { answers };
      });
    },
    clearAnswer(id) {
      update(prev => {
        const answers = { ...prev.answers };
        const answerNotes = { ...prev.answerNotes };
        delete answers[id];
        delete answerNotes[id];
        return { answers, answerNotes };
      });
    },
    updateAnswerNote(id, note) {
      update(prev => {
        const answerNotes = { ...prev.answerNotes };
        if (note.trim()) answerNotes[id] = note;
        else delete answerNotes[id];
        return { answerNotes };
      });
    },
    updateVisibility(id, visibility) {
      update(prev => ({ visibilityByQuestion: { ...prev.visibilityByQuestion, [id]: visibility } }));
    },
    updateExcludedSections: excludedSections => update(() => ({ excludedSections })),
    updateArtifactFormat: artifactFormat => update(prev => ({
      artifactFormat,
      lastPublicFormat: artifactFormat === "private" ? publicFormat(prev) : artifactFormat,
    })),
    updateTone: tone => update(() => ({ tone })),
    updateDepth(depth) {
      update(prev => ({
        onboarding: {
          recipient: prev.onboarding?.recipient ?? "",
          misunderstanding: prev.onboarding?.misunderstanding ?? "",
          depth,
        },
      }));
    },
    setStorageMode(storageMode) {
      if (storageMode === "memory") clearAddress();
      setState(prev => ({ ...prev, storageMode }));
    },
    importDraftJson(raw) {
      const parsed = parseManualStateBackup(raw);
      if (!parsed.state) return { ok: false, error: parsed.error };
      if (manual.visibilityCounts.answeredCount && !window.confirm("Replace this intro with the backup? You’ll lose unsaved changes.")) {
        return { ok: false, error: "Your current intro is unchanged." };
      }
      restore(parsed.state);
      return { ok: true, mode: parsed.state.mode };
    },
  };
  const manual = createManualWorkspace(state, state.mode, actions)!;
  return { manual, syncError, clearAddress };
}
