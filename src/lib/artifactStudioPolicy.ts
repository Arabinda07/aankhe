/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { ArtifactFormat, TonePreference } from "./schemaTypes";
import type { ManualViewMode } from "./visibilityPolicy";
import type { ManualWorkspace } from "./manualWorkspace";

export interface ArtifactFormatOption {
  id: ArtifactFormat;
  label: string;
  description: string;
}

export interface ArtifactToneOption {
  id: TonePreference;
  label: string;
}

export interface ArtifactStudioPolicy {
  manual: ReturnType<ManualWorkspace["composeManual"]>;
  exportMode: ManualViewMode;
  sharedUrl: string;
  reviewCounts: { included: number; privateCount: number; omitted: number };
  formatOptions: readonly ArtifactFormatOption[];
  toneOptions: readonly ArtifactToneOption[];
  isSectionExcluded: (sectionId: string) => boolean;
}

export const ARTIFACT_FORMAT_OPTIONS: readonly ArtifactFormatOption[] = [
  { id: "full", label: "Full intro", description: "All included answers in the sections you selected." },
  { id: "summary", label: "Summary intro", description: "The first three selected sections that have included answers." },
  { id: "private", label: "Private copy", description: "Save a poster or PDF with included and private answers from selected sections. Omitted answers stay out." },
];

export const ARTIFACT_TONE_OPTIONS: readonly ArtifactToneOption[] = [
  { id: "default", label: "Default" },
  { id: "softer", label: "Softer" },
  { id: "direct", label: "More direct" },
  { id: "warmer", label: "Warmer" },
  { id: "professional", label: "Professional" },
  { id: "shorter", label: "Shorter" },
];

export function createArtifactStudioPolicy(workspace: ManualWorkspace): ArtifactStudioPolicy {
  const exportMode = workspace.artifactFormat === "private" ? "private" : "included";
  const manual = workspace.composeManual({ viewMode: exportMode });
  // Private copy can cover more sections than the last public summary.
  let included = manual.shareableCount;
  let privateCount = manual.privateCount;
  if (exportMode === "private") {
    const selected = workspace.config.questions.filter(question =>
      manual.sections.some(section => section.id === question.sectionId) && workspace.hasResponse(question.id)
    );
    included = selected.filter(question => workspace.getVisibility(question) === "share").length;
    privateCount = selected.filter(question => workspace.getVisibility(question) === "private").length;
  }
  return {
    manual,
    reviewCounts: { included, privateCount, omitted: manual.answeredCount - included - privateCount },
    exportMode,
    sharedUrl: exportMode === "included" && manual.sections.length ? workspace.getShareUrl() : "",
    formatOptions: ARTIFACT_FORMAT_OPTIONS,
    toneOptions: ARTIFACT_TONE_OPTIONS,
    isSectionExcluded: (sectionId) => workspace.excludedSections.includes(sectionId),
  };
}

export function toggleExcludedSection(excludedSections: string[], sectionId: string): string[] {
  return excludedSections.includes(sectionId)
    ? excludedSections.filter((id) => id !== sectionId)
    : [...excludedSections, sectionId];
}
