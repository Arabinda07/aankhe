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

  if (question.type === "scale") return formatScale(question, Number(value));
  return String(value);
}

const SCALE_PROSE: Record<string, Record<number, string>> = {
  M_M_08: {
    1: "In close relationships, I feel steadier with more independent time.",
    2: "In close relationships, I lean toward more independent time.",
    3: "In close relationships, I need a balance of independent time and shared time.",
    4: "In close relationships, I lean toward more shared time.",
    5: "In close relationships, I feel steadier with more shared time.",
  },
  M_D_11: {
    1: "I need notice before I can say yes to plans.",
    2: "I usually need some notice before I can say yes to plans.",
    3: "I can say yes to plans with a little notice, and sometimes on the spot.",
    4: "Spontaneous plans are usually easy for me.",
    5: "Spontaneous plans are easy for me.",
  },
  W_M_12: {
    1: "Back-to-back video meetings drain my energy quickly.",
    2: "Back-to-back video meetings usually drain my energy.",
    3: "Back-to-back video meetings can go either way for my energy.",
    4: "Back-to-back video meetings are usually manageable, and sometimes energizing.",
    5: "Back-to-back video meetings are usually energizing for me.",
  },
  W_D_09: {
    1: "After an interruption, I can usually refocus quickly.",
    2: "After an interruption, I usually need a short reset before I can refocus.",
    3: "After an interruption, I need a moderate pause before I can refocus.",
    4: "After an interruption, it usually takes me a while to refocus.",
    5: "After an interruption, it takes me a long time to refocus.",
  },
  W_D_11: {
    1: "When I hand off a task, I usually keep the handoff high-level.",
    2: "When I hand off a task, I usually give a light amount of detail.",
    3: "When I hand off a task, I give a moderate amount of detail.",
    4: "When I hand off a task, I usually include a good amount of detail.",
    5: "When I hand off a task, I usually give a detailed handoff.",
  },
  W_D_17: {
    1: "Saying no to a new project is usually easy for me.",
    2: "Saying no to a new project is usually fairly easy for me.",
    3: "Saying no to a new project takes some effort for me.",
    4: "Saying no to a new project is often hard for me.",
    5: "Saying no to a new project is hard for me.",
  },
  U_D_16: {
    1: "When feelings are hurt, we tend to assume harm quickly.",
    2: "When feelings are hurt, we sometimes assume harm before checking intent.",
    3: "When feelings are hurt, we are mixed about checking intent before reacting.",
    4: "When feelings are hurt, we usually try to check intent before reacting.",
    5: "When feelings are hurt, we check intent first.",
  },
};

function formatScale(question: Question, value: number): string {
  return SCALE_PROSE[question.id]?.[value] ?? String(value);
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
