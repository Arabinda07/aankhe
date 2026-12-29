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
  formatOptions: readonly ArtifactFormatOption[];
  toneOptions: readonly ArtifactToneOption[];
  isSectionExcluded: (sectionId: string) => boolean;
}

export const ARTIFACT_FORMAT_OPTIONS: readonly ArtifactFormatOption[] = [
  { id: "full", label: "Full intro", description: "A complete version with all included sections." },
  { id: "summary", label: "Summary intro", description: "A focused, shorter version for quick reading." },
  { id: "private", label: "Private copy", description: "Local image and PDF with private answers. Omitted answers stay out." },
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
  return {
    manual,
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
