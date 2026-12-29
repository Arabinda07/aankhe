/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type {
  ArtifactFormat,
  ComposedManual,
  ComposedSection,
  ComposedSectionDetail,
  ManualState,
  Question,
  TonePreference,
} from "./schemaTypes";
import { findQuestionOption, getModeConfigForDepth, getOptionManualMeaning } from "./protocolManifest";
import { answerValueIsPresent } from "./answerUiPolicy";
import { createVisibilityPolicy, publicFormat, selectManualQuestions } from "./visibilityPolicy";
import type { ManualViewMode } from "./visibilityPolicy";

export interface ManualComposeOptions {
  viewMode?: ManualViewMode;
  excludedSections?: string[];
}

export function composeManual(
  state: ManualState,
  options: ManualComposeOptions = {}
): ComposedManual {
  const { viewMode = "private", excludedSections } = options;
  if (viewMode === "included" && state.artifactFormat === "private") {
    state = { ...state, artifactFormat: publicFormat(state) };
  }
  const config = getModeConfigForDepth(state.mode, state.onboarding?.depth || "manual");
  const artifactFormat = state.artifactFormat || "full";
  const tone = state.tone || "default";
  const selection = excludedSections ? { ...state, excludedSections } : state;
  const visibilityPolicy = createVisibilityPolicy(selection);
  const visibleQuestions = selectManualQuestions(selection, viewMode);
  const composedSections: ComposedSection[] = [];

  for (const section of config.sections) {
    const details: ComposedSectionDetail[] = [];
    for (const question of visibleQuestions) {
      if (question.sectionId !== section.id) continue;
      const isPrivate = visibilityPolicy.visibilityFor(question) === "private";
      const value = state.answers[question.id];
      if (answerValueIsPresent(value)) {
        const answer = formatAnswer(question, value);
        const template = question.manualTemplate || `${question.label} {answer}`;
        details.push({
          text: renderAnswer(template, answer, tone),
          isPrivate,
        });
      }
      const note = state.answerNotes?.[question.id];
      if (note?.trim()) details.push({ text: note, isPrivate });
    }
    if (details.length) composedSections.push({ ...section, details });
  }

  const topic = state.onboarding?.misunderstanding;
  const recognitionSummaries = topic && composedSections.length && artifactFormat !== "summary" &&
    !composedSections.some(section => section.title.toLowerCase() === topic.toLowerCase())
    ? [`This intro is about ${topic}.`] : [];
  return {
    id: `manual-${state.mode}-${state.updatedAt}`,
    updatedAt: state.updatedAt,
    mode: state.mode,
    title: titleForFormat(config.name, artifactFormat),
    audience: audienceFor(state),
    artifactFormat,
    tone,
    atAGlance: recognitionSummaries[0] || "",
    recognitionSummaries,
    sections: composedSections,
    ...visibilityPolicy.getCounts(),
  };
}

function formatAnswer(question: Question, value: ManualState["answers"][string]): string {
  if (Array.isArray(value)) {
    const labels = value.map((item) => formatSingleAnswer(question, item));
    if (question.id === "M_M_03") return labels.join(" ").replace(". I appreciate", ". I also appreciate");
    if (labels.length === 1) return labels[0];
    if (labels.length === 2) return labels.join(" and ");
    if (labels.length > 2) return `${labels.slice(0, -1).join(", ")}, and ${labels[labels.length - 1]}`;
    return "";
  }

  if (typeof value === "string") {
    return formatSingleAnswer(question, value);
  }

  return String(value);
}

function formatSingleAnswer(question: Question, value: string): string {
  const option = findQuestionOption(question, value);
  return option ? getOptionManualMeaning(option) : value;
}

function audienceFor({ mode, onboarding }: ManualState): string {
  const recipient = onboarding?.recipient;
  if (mode === "talk" && recipient === "hard conversation") return "a hard conversation";
  if (mode === "us" && recipient === "two of us") return "the two of us";
  if (recipient) return recipient;
  if (mode === "work") return "someone I work with";
  if (mode === "talk") return "someone I need to talk to";
  if (mode === "us") return "someone close to me";
  return "someone who wants to understand me";
}

function titleForFormat(baseTitle: string, format: ArtifactFormat): string {
  if (format === "summary") return "Summary intro";
  if (format === "private") return "Private copy";
  return baseTitle;
}

// Change only the generated framing. Notes and answers can contain multiple sentences.
function renderAnswer(template: string, answer: string, tone: TonePreference): string {
  if (tone === "shorter") {
    template = template.replace("When something matters, it helps me to", "It helps me to")
      .replace("My main goal for this conversation is", "My goal is");
  } else if (tone === "direct") {
    template = template.replace(", please ", ", ").replace("My main goal for this conversation is", "My goal is");
  } else if (tone === "softer") {
    template = template.replace(", please ", ", it would help if you could ")
      .replace("My main goal for this conversation is", "My hope is");
  } else if (tone === "warmer") {
    template = template.replace(", please ", ", it helps me when you ");
  }

  if (/[.!?…]["'”’)]?\s*$/u.test(answer)) template = template.replace("{answer}.", "{answer}");
  return template.replace("{answer}", () => answer);
}
