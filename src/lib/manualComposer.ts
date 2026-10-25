/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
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
import { createVisibilityPolicy } from "./visibilityPolicy";
import type { ManualViewMode } from "./visibilityPolicy";

export interface ManualComposeOptions {
  viewMode?: ManualViewMode;
  excludedSections?: string[];
}

export function composeManual(
  state: ManualState,
  options: ManualComposeOptions = {}
): ComposedManual {
  const { viewMode = "private", excludedSections = [] } = options;
  const config = getModeConfigForDepth(state.mode, state.onboarding?.depth || "manual");
  const answers = state.answers;
  const answerNotes = state.answerNotes || {};
  const artifactFormat = state.artifactFormat || "full";
  const tone = state.tone || "default";
  const visibilityPolicy = createVisibilityPolicy(state);

  const answeredQuestions = Object.keys(answers);
  const visibilityCounts = visibilityPolicy.getCounts();

  const sectionLimit = getFormatSectionLimit(artifactFormat);
  let globalDetailIndex = 0;

  const composedSections: ComposedSection[] = config.sections
    .filter((section) => !excludedSections.includes(section.id))
    .slice(0, sectionLimit)
    .map((section) => {
      const sectionQuestions = config.questions.filter((q) => q.sectionId === section.id);
      const sectionAnswers = sectionQuestions.filter((q) => !!answers[q.id]);

      const details: ComposedSectionDetail[] = [];

      sectionAnswers.forEach((q) => {
        const val = answers[q.id];
        if (!visibilityPolicy.canAppearInManual(q, viewMode)) return;

        let formattedAnswer = formatAnswer(q, val);
        const isPrivate = visibilityPolicy.visibilityFor(q) === "private";

        if (q.manualTemplate) {
          if (["select", "multiSelect", "yesNoMaybe", "pairedChoice"].includes(q.type)) {
            formattedAnswer = formattedAnswer.toLowerCase();
          }
          details.push({
            text: applyTone(
              q.manualTemplate.replace("{answer}", formattedAnswer),
              tone,
              q,
              globalDetailIndex,
              false
            ),
            isPrivate,
          });
        } else {
          details.push({
            text: applyTone(`${q.label} ${formattedAnswer}`, tone, q, globalDetailIndex, false),
            isPrivate,
          });
        }
        globalDetailIndex += 1;

        const note = answerNotes[q.id]?.trim();
        if (note) {
          details.push({
            text: applyTone(`In my words: ${note}`, tone, q, globalDetailIndex, true),
            isPrivate,
          });
          globalDetailIndex += 1;
        }
      });

      return {
        id: section.id,
        title: section.title,
        description: section.description,
        details,
      };
    })
    .filter((s) => s.details.length > 0);

  const recognitionSummaries = buildRecognitionSummaries(state, viewMode);
  let atAGlance =
    recognitionSummaries[0] ||
    "Your manual will start taking shape as you answer a few more questions.";
  if (answeredQuestions.length > 3) {
    atAGlance = recognitionSummaries[0] || defaultAtAGlance(state.mode, answers);
  }

  return {
    id: `manual-${Date.now()}`,
    mode: state.mode,
    title: titleForFormat(config.name, artifactFormat),
    subtitle: config.label,
    audience: state.onboarding?.recipient || defaultAudience(state.mode),
    artifactFormat,
    tone,
    recipientNote: buildRecipientNote(artifactFormat, tone, state.mode),
    atAGlance,
    recognitionSummaries,
    sections: composedSections,
    ...visibilityCounts,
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

function defaultAudience(mode: ModeId): string {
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

function getFormatSectionLimit(format: ArtifactFormat): number {
  if (format === "summary") return 3;
  return Number.POSITIVE_INFINITY;
}

function defaultAtAGlance(mode: ModeId, answers: ManualState["answers"]): string {
  if (mode === "me") {
    const name = answers["M_01"];
    if (name) {
      return `${name} connects best when people ask clearly, listen closely, and do not make them start from zero.`;
    }

    return "I connect best when people ask clearly, listen closely, and do not make me start from zero.";
  }

  if (mode === "work") {
    return "I do my best work when expectations are clear, context is visible, and feedback arrives early enough to use.";
  }

  if (mode === "talk") {
    return "I can have hard conversations more clearly when directness comes with enough room to respond carefully.";
  }

  return "We understand each other better when we make fewer assumptions and say what is underneath the reaction.";
}

function applyTone(
  text: string,
  tone: TonePreference,
  question: Question,
  detailIndex = 0,
  isNote = false
): string {
  if (tone === "default") return text;
  if (tone === "shorter") return shortenSentence(text);

  if (tone === "professional") {
    if (isNote) {
      return text.replace(/^In my words:\s*/i, "Additional context: ");
    }
    if (detailIndex === 0) {
      return `I value clarity and follow-through. ${text}`;
    }
    return text
      .replace(/^Please use /i, "I work best with ")
      .replace(/^I usually /i, "In practice, I ");
  }

  if (tone === "warmer") {
    if (isNote) {
      return text;
    }
    if (detailIndex === 0) {
      return `${text} A little warmth helps this land well.`;
    }
    return text
      .replace(/^Please /i, "It means a lot when you ")
      .replace(/^When I am overwhelmed, I need /i, "When I am stretched thin, it really helps to have ");
  }

  if (tone === "direct") {
    if (isNote) {
      return text.replace(/^In my words:\s*/i, "Note: ");
    }
    return text
      .replace(/^Please /i, "")
      .replace("I usually need", "I need")
      .replace("I tend to ", "I ")
      .replace(/^It helps when /i, "");
  }

  if (tone === "softer") {
    if (isNote) {
      return text;
    }
    if (question.defaultVisibility !== "share") {
      return detailIndex % 2 === 0
        ? `It may help to know that ${lowercaseFirst(text)}`
        : `For gentler context, ${lowercaseFirst(text)}`;
    }
    return detailIndex % 2 === 0
      ? `It helps when ${lowercaseFirst(text)}`
      : `Things tend to go more smoothly when ${lowercaseFirst(text)}`;
  }

  return text;
}

function lowercaseFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

function shortenSentence(text: string): string {
  const sentence = text.split(".")[0]?.trim();
  return sentence ? `${sentence}.` : text;
}

function buildRecognitionSummaries(state: ManualState, viewMode: ManualViewMode): string[] {
  const config = getModeConfigForDepth(state.mode, state.onboarding?.depth || "manual");
  const visibilityPolicy = createVisibilityPolicy(state);
  const visibleQuestions = config.questions.filter(
    (question) => state.answers[question.id] && visibilityPolicy.canAppearInManual(question, viewMode)
  );
  const visibleAnswers = visibleQuestions.map((question) =>
    formatAnswer(question, state.answers[question.id]).toLowerCase()
  );
  const joined = visibleAnswers.join(" ");
  const summaries: string[] = [];

  if (state.onboarding?.misunderstanding) {
    summaries.push(`So far, your manual is about ${state.onboarding.misunderstanding}, not a generic profile.`);
  }

  if (
    joined.includes("direct") &&
    (joined.includes("time to think") ||
      joined.includes("room to pause") ||
      joined.includes("process") ||
      joined.includes("write first") ||
      joined.includes("pre-read"))
  ) {
    summaries.push(
      "You value direct communication, but you may need time before you can respond well. The manual should say both, so people do not mistake your pause for avoidance."
    );
  } else if (joined.includes("space") || joined.includes("quiet")) {
    summaries.push(
      "You do better when people leave room for your pace instead of filling the silence with guesses."
    );
  } else if (joined.includes("context") || joined.includes("clear") || joined.includes("pre-read")) {
    summaries.push(
      "Your answers point toward a need for clear context before people expect a useful response."
    );
  }

  if (
    state.mode === "work" &&
    (joined.includes("own the path") || joined.includes("long quiet blocks") || joined.includes("prioritize"))
  ) {
    summaries.push(
      "At work, you do your sharpest thinking when goals and priorities are named upfront and focus blocks stay protected."
    );
  } else if (
    state.mode === "talk" &&
    (joined.includes("request") || joined.includes("goal") || joined.includes("walk"))
  ) {
    summaries.push(
      "This note frames the conversation around a specific, workable request rather than blame or replay."
    );
  } else if (
    state.mode === "us" &&
    (joined.includes("return") || joined.includes("assuming") || joined.includes("honesty"))
  ) {
    summaries.push(
      "Between the two of you, steadiness comes from naming what is underneath a reaction and knowing a pause always includes a return."
    );
  }

  const firstSection = config.sections.find((sec) =>
    visibleQuestions.some((q) => q.sectionId === sec.id)
  ) || config.sections[0];
  if (firstSection && visibleAnswers.length > 0) {
    summaries.push(
      `In ${firstSection.title.toLowerCase()}, your answers are beginning to name what helps people understand you with less guessing.`
    );
  }

  return [...new Set(summaries)];
}
