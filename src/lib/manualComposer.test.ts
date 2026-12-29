import assert from "node:assert/strict";
import test from "node:test";
import { composeManual } from "./manualComposer.ts";
import { PROTOCOL_MANIFEST, getOptionManualMeaning, getOptionValue } from "./protocolManifest.ts";
import { SAMPLE_PERSONAL_STATE, SAMPLE_STATES_BY_MODE } from "./sampleState.ts";
import type { ManualState, TonePreference } from "./schemaTypes.ts";

const tones: TonePreference[] = ["default", "softer", "direct", "warmer", "professional", "shorter"];
const draft: ManualState = {
  mode: "me",
  storageMode: "memory",
  updatedAt: "2026-05-10T00:00:00.000Z",
  onboarding: { depth: "deep", recipient: "a friend", misunderstanding: "what gets misread" },
  answers: {},
  visibilityByQuestion: {},
};

test("every answer choice renders as prose in all six tones", () => {
  for (const { id: mode, questions } of Object.values(PROTOCOL_MANIFEST)) {
    for (const q of questions) {
      if (q.type === "pairedChoice") {
        assert.deepEqual(q.options?.map(getOptionValue), [q.leftLabel, q.rightLabel, "Both are true", "Neither fits"]);
      }
      const options = q.options?.map(option => ({
        value: q.type === "multiSelect" ? [getOptionValue(option)] : getOptionValue(option),
        expected: getOptionManualMeaning(option),
      })) ?? (q.type === "scale" ? [{ value: 3, expected: "3" }] : [{ value: "my own words", expected: "my own words" }]);

      for (const { value, expected } of options) {
        for (const tone of tones) {
          const manual = composeManual({
            ...draft, mode, tone, answers: { [q.id]: value }, visibilityByQuestion: { [q.id]: "share" },
          }, { viewMode: "included" });
          const text = manual.sections[0]?.details[0]?.text;
          const context = `${q.id} (${tone}, ${value}) → ${text}`;
          assert.ok(text?.includes(expected), context);
          assert.match(text, /^[A-Z].*[.!?]$/, context);
          assert.doesNotMatch(text, /\bi\b|\b(?:both are true|neither fits)\b|\{answer\}|\w_\w|undefined|[.!?]\./, context);
          assert.doesNotMatch(text, /usually (?:may|often)|please calls|with I like|as the stakes|use talk|start with listen/i, context);
        }
      }
    }
  }
});

test("tone changes preserve authored punctuation, multiple sentences and literal replacement characters", () => {
  const answer = "Dr. Sen wrote $&. Meet at 3.5? Wait!";
  const note = "I tend to pause. I'm thinking. Ready?";
  for (const tone of tones) {
    const manual = composeManual({
      ...draft, tone, answers: { M_M_06: answer }, answerNotes: { M_M_06: note },
    }, { viewMode: "private" });
    const [prose, annotation] = manual.sections[0].details;
    assert.ok(prose.text.includes(answer));
    assert.doesNotMatch(prose.text, /!\./);
    assert.ok(annotation.text.endsWith(note));
  }
});

test("summary starts with nonempty sections, including note-only responses, and excludes unseen context", () => {
  const state: ManualState = {
    ...draft, artifactFormat: "summary",
    answers: { M_M_02: "quiet", M_M_04: "recover", M_M_11: "direct", M_M_05: "space" },
    answerNotes: { M_M_03: "Let us try again." },
    visibilityByQuestion: { M_M_02: "private", M_M_11: "hide", M_M_05: "share", M_M_03: "share" },
    excludedSections: ["connection"],
  };
  const manual = composeManual(state, { viewMode: "included" });
  assert.deepEqual(manual.sections.map(s => s.id), ["tension", "rhythm"]);
  assert.deepEqual(manual.sections[0].details, [{ text: "In my words: Let us try again.", isPrivate: false }]);
  assert.deepEqual(manual.recognitionSummaries, composeManual({
    ...state, answers: { M_M_04: "recover" },
  }, { viewMode: "included" }).recognitionSummaries);
  assert.equal(manual.updatedAt, state.updatedAt);
  assert.equal(manual.id, `manual-me-${state.updatedAt}`);
  const empty = composeManual(state, { viewMode: "included", excludedSections: ["connection", "tension", "rhythm"] });
  assert.deepEqual(empty.sections, []);
  assert.deepEqual(empty.recognitionSummaries, []);
  assert.equal(empty.atAGlance, "");
  assert.equal(composeManual(SAMPLE_PERSONAL_STATE).hiddenCount, 1);
});

test("recognition uses only explicit, visible choices and never guesses from free text", () => {
  const state: ManualState = {
    ...draft,
    mode: "work",
    answers: { W_M_01: "pre_read", W_M_02: "direct_private", W_M_09: "I dislike quiet spaces." },
    visibilityByQuestion: { W_M_09: "share" },
  };
  const included = composeManual(state, { viewMode: "included" });
  assert.match(included.recognitionSummaries.join(" "), /direct communication/);
  const excluded = composeManual({ ...state, excludedSections: ["communication"] }, { viewMode: "included" });
  assert.deepEqual(excluded.recognitionSummaries, ["This intro is about what gets misread."]);
  assert.equal(excluded.shareableCount, 1);
  state.visibilityByQuestion.W_M_02 = "private";
  assert.doesNotMatch(composeManual(state, { viewMode: "included" }).recognitionSummaries.join(" "), /direct communication/);
});

test("recognition respects each question's meaning across all tones", () => {
  const cases: Partial<ManualState>[] = [
    { mode: "us", answers: { U_M_03: ["space"] } },
    { mode: "work", answers: { W_M_02: "direct_private", W_D_03: "pause" } },
    { mode: "talk", answers: { T_M_06: "Please just listen. I don't want a next step." } },
  ];
  for (const tone of tones) {
    for (const state of cases) {
      const manual = composeManual({ ...draft, ...state, tone });
      assert.equal(manual.sections.length > 0, true);
      assert.deepEqual(manual.recognitionSummaries, ["This intro is about what gets misread."]);
    }
    const shared = composeManual({ ...SAMPLE_STATES_BY_MODE.us, tone }, { viewMode: "included" });
    assert.match(shared.recognitionSummaries.join(" "), /We both appreciate direct communication/);
    assert.equal(shared.audience, "the two of us");
    assert.equal(composeManual({ ...SAMPLE_STATES_BY_MODE.talk, tone }).audience, "a hard conversation");
  }
});
