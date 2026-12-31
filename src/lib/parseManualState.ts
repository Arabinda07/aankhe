import { answerValueIsPresent } from "./answerUiPolicy";
import { getModeConfigForDepth, getOptionValue, PROTOCOL_MANIFEST } from "./protocolManifest";
import type { ManualState, ModeId, Question } from "./schemaTypes";

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isSupportedManualMode(mode: unknown): mode is ModeId {
  return typeof mode === "string" && Object.hasOwn(PROTOCOL_MANIFEST, mode);
}

function validAnswer(q: Question, value: unknown): value is ManualState["answers"][string] {
  if (q.type === "text" || q.type === "textarea") return typeof value === "string";
  if (q.type === "scale") {
    return typeof value === "number" && Number.isInteger(value) &&
      value >= (q.min ?? 1) && value <= (q.max ?? 5);
  }
  const choices = q.options?.map(getOptionValue) ?? [];
  if (q.type === "multiSelect") {
    return Array.isArray(value) && value.length <= choices.length &&
      new Set(value).size === value.length && value.every(item => choices.includes(item));
  }
  return typeof value === "string" && choices.includes(value);
}

function isTone(value: unknown): value is ManualState["tone"] {
  return value === undefined || value === "default" || value === "softer" ||
    value === "direct" || value === "warmer" || value === "professional" || value === "shorter";
}

function isTimestamp(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.test(value)) return false;
  if (!Number.isFinite(Date.parse(value))) return false;
  // Date.parse silently rolls impossible dates such as February 30 into March.
  const day = value.slice(0, 10);
  return new Date(day).toISOString().startsWith(day);
}

export function parseManualState(raw: unknown): ManualState | null {
  if (!record(raw)) return null;
  const { mode, answers, answerNotes, visibilityByQuestion, onboarding, artifactFormat,
    storageMode, tone, updatedAt, excludedSections, lastPublicFormat } = raw;
  if (!isSupportedManualMode(mode) || !record(answers) || !record(visibilityByQuestion) ||
      (answerNotes !== undefined && !record(answerNotes)) ||
      (storageMode !== undefined && storageMode !== "url" && storageMode !== "memory") ||
      (artifactFormat !== undefined && artifactFormat !== "private" && artifactFormat !== "full" && artifactFormat !== "summary") ||
      (lastPublicFormat !== undefined && lastPublicFormat !== "summary" && lastPublicFormat !== "full") ||
      !isTone(tone) || !isTimestamp(updatedAt)) return null;

  const state: ManualState = {
    mode, answers: {}, visibilityByQuestion: {}, answerNotes: {}, storageMode: "memory",
    tone, artifactFormat, lastPublicFormat, updatedAt: new Date(updatedAt).toISOString(),
  };
  if (onboarding !== undefined) {
    if (!record(onboarding)) return null;
    const { depth, recipient, misunderstanding } = onboarding;
    if ((depth !== "short" && depth !== "manual" && depth !== "deep" && depth !== "note") ||
        typeof recipient !== "string" || typeof misunderstanding !== "string") return null;
    state.onboarding = { depth, recipient, misunderstanding };
  }
  const config = getModeConfigForDepth(mode, state.onboarding?.depth);
  if (excludedSections !== undefined) {
    if (!Array.isArray(excludedSections) ||
        !excludedSections.every(id => config.sections.some(section => section.id === id))) return null;
    state.excludedSections = [...new Set<string>(excludedSections)];
  }

  const questions = new Map(config.questions.map(q => [q.id, q]));
  for (const [id, value] of Object.entries(answers)) {
    const question = questions.get(id);
    if (!question || !validAnswer(question, value)) return null;
    if (answerValueIsPresent(value)) state.answers[id] = value;
  }
  for (const [id, note] of Object.entries(answerNotes ?? {})) {
    if (!questions.has(id) || typeof note !== "string") return null;
    if (note.trim()) state.answerNotes![id] = note;
  }
  for (const [id, visibility] of Object.entries(visibilityByQuestion)) {
    if (!questions.has(id) || (visibility !== "private" && visibility !== "hide" && visibility !== "share")) return null;
    state.visibilityByQuestion[id] = visibility;
  }
  return state;
}
