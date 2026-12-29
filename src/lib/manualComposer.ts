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
  ModeId,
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
          text: renderAnswer(template, answer, tone, question === visibleQuestions[0]),
          isPrivate,
        });
      }
      const note = state.answerNotes?.[question.id]?.trim();
      if (note) {
        const prefix = tone === "professional" ? "Additional context" :
          tone === "direct" || tone === "shorter" ? "Note" : "In my words";
        details.push({ text: `${prefix}: ${note}`, isPrivate });
      }
    }
    if (details.length) composedSections.push({ ...section, details });
  }

  const recognitionSummaries = buildRecognitionSummaries(state, visibleQuestions);
  return {
    id: `manual-${state.mode}-${state.updatedAt}`,
    updatedAt: state.updatedAt,
    mode: state.mode,
    title: titleForFormat(config.name, artifactFormat),
    subtitle: config.label,
    audience: audienceFor(state),
    artifactFormat,
    tone,
    recipientNote: buildRecipientNote(artifactFormat, tone, state.mode),
    atAGlance: recognitionSummaries[0] || "",
    recognitionSummaries,
    sections: composedSections,
    ...visibilityPolicy.getCounts(),
  };
}

function formatAnswer(question: Question, value: ManualState["answers"][string]): string {
  if (Array.isArray(value)) {
    const labels = value.map((item) => formatSingleAnswer(question, item));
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

function buildRecipientNote(
  format: ArtifactFormat,
  tone: TonePreference,
  mode: ModeId
): string {
  if (tone === "warmer") {
    return "This is not a demand or a diagnosis. It is shared context so we can understand each other with less guessing and more care.";
  }
  if (tone === "direct") {
    return "This is practical context on how I operate so we do not have to guess or start from zero.";
  }
  if (tone === "professional" || mode === "work") {
    return "This is not a demand or a diagnosis. It is working context: a straightforward way to collaborate with me without starting from zero.";
  }
  if (format === "summary") {
    return "This is a short context note: the essentials for understanding me without starting from zero.";
  }
  return "This is not a demand or a diagnosis. It is context: a way to understand me without making me start from zero.";
}

// Change only the generated framing. Notes and answers can contain multiple sentences.
function renderAnswer(template: string, answer: string, tone: TonePreference, first: boolean): string {
  if (tone === "shorter") {
    template = template.replace(". Please ask before assuming.", ".")
      .replace("My main goal for this conversation is", "My goal is")
      .replace("When something matters, I process best when I can", "I process best when I can");
  } else if (tone === "direct") {
    template = template.replace(/^Please (\w)/, (_, letter: string) => letter.toUpperCase())
      .replace("I usually need", "I need")
      .replace("I tend to ", "I ");
  } else if (tone === "softer") {
    template = template.replace(/^Please /, "It would help if you could ")
      .replace("we should ", "we could ")
      .replace(/^My request is /, "I would appreciate ");
    if (first && !template.startsWith("It would help")) template = `I hope this helps. ${template}`;
  } else if (tone === "professional" && first) {
    template = `I value clarity and follow-through. ${template}`;
  } else if (tone === "warmer") {
    template = template.replace(/^Please /, "It means a lot when you ");
    if (first) template = `Thank you for taking the time to read this. ${template}`;
  }

  if (/[.!?…]["'”’)]?\s*$/u.test(answer)) template = template.replace("{answer}.", "{answer}");
  return template.replace("{answer}", () => answer);
}

function buildRecognitionSummaries(
  state: ManualState,
  visibleQuestions: Question[]
): string[] {
  if (!visibleQuestions.length || state.artifactFormat === "summary") return [];
  // Different questions reuse choices like "space" and "pause" with unrelated meanings.
  const selected = (id: string, choice: string) => {
    if (!visibleQuestions.some(q => q.id === id && q.options)) return false;
    const answer = state.answers[id];
    return Array.isArray(answer) ? answer.includes(choice) : answer === choice;
  };
  const summaries: string[] = [];

  if (state.onboarding?.misunderstanding) {
    summaries.push(`This intro is about ${state.onboarding.misunderstanding}.`);
  }

  if (selected("U_M_02", "direct_honesty") && selected("U_M_02", "time_to_respond")) {
    summaries.push("We both appreciate direct communication and time to respond.");
  } else if (
    (selected("W_M_02", "direct_private") && selected("W_M_01", "pre_read")) ||
    (selected("M_D_03", "Tell me plainly") &&
      (selected("M_M_10", "write_first") || selected("M_M_10", "pause") || selected("M_D_10", "time_to_reply")))
  ) {
    summaries.push("I appreciate direct communication and may need time to think before responding.");
  } else if (selected("M_D_10", "time_to_reply") || selected("M_M_10", "pause")) {
    summaries.push("It helps when people give me room to respond at my own pace.");
  } else if (selected("W_M_02", "context_first") || selected("W_M_01", "pre_read") || selected("W_M_03", "clear_brief")) {
    summaries.push("Clear context helps me respond.");
  }

  if (selected("W_M_07", "long_blocks") && (selected("W_M_03", "autonomy") || selected("W_M_06", "prioritize"))) {
    summaries.push("At work, I value clear priorities and time to focus.");
  } else if (selected("U_M_01", "space_then_return")) {
    summaries.push("We can take a pause and agree on when to come back to the conversation.");
  }

  return summaries;
}
