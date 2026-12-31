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

test("a private copy keeps the personal title", () => {
  const manual = composeManual({
    ...draft, artifactFormat: "private", answers: { M_M_01: ["listen"] },
    visibilityByQuestion: { M_M_01: "share" },
  });
  assert.equal(manual.title, "A little about me");
  assert.equal(manual.artifactFormat, "private");
});

test("scale answers read as sentences rather than form scores", () => {
  const manual = composeManual({
    ...draft, answers: { M_M_08: 2 }, visibilityByQuestion: { M_M_08: "private" },
  });
  assert.equal(manual.sections[0].details[0].text, "In close relationships, I lean toward more independent time.");
  assert.doesNotMatch(manual.sections[0].details[0].text, /out of 5|1 =/);
});

test("a finished short intro with default visibility still has a shareable preview", () => {
  const state: ManualState = {
    mode: "us",
    storageMode: "memory",
    updatedAt: "2026-05-10T00:00:00.000Z",
    onboarding: { depth: "short", recipient: "two of us", misunderstanding: "" },
    answers: {
      U_M_01: "space_then_return",
      U_M_02: ["clear_plans"],
      U_M_05: ["ask_before_assuming"],
    },
    visibilityByQuestion: {},
  };
  const manual = composeManual(state, { viewMode: "included" });
  assert.ok(manual.sections.length > 0);
  assert.equal(manual.shareableCount, 3);
});

test("the shared sample keeps the writer’s words and ends with the selected answers", () => {
  const manual = composeManual(SAMPLE_PERSONAL_STATE, { viewMode: "included" });
  assert.equal(manual.title, "A little about me");
  assert.deepEqual(manual.sections.map(section => section.title), [
    "What helps me feel close", "How I communicate", "Boundaries", "Time together and time alone",
  ]);
  assert.deepEqual(manual.recognitionSummaries, []);
  assert.deepEqual(manual.sections.flatMap(section => section.details.map(detail => detail.text)), [
    "When I’m having a hard time, it helps if you give me space and stay nearby quietly.",
    "I tend to notice care through small check-ins and respecting my space.",
    "When something matters, it helps me to write first.",
    "If I pause before replying, I am usually trying to give you a careful answer rather than pulling away.",
    "For unplanned calls, it helps me when you ask before calling.",
    "When we spend a long time together, I may need recovery time afterward.",
  ]);
});

test("mutual support, scale direction and notes survive every tone", () => {
  for (const tone of tones) {
    const mutual = composeManual({ ...draft, tone, mode: "us", answers: { U_D_02: ["space"] } });
    assert.equal(mutual.sections[0].details[0].text, "When one of us is struggling, it helps to give each other space.");
    const note = "I usually need a pause. Please ask before assuming.";
    const work = composeManual({ ...draft, tone, mode: "work", answers: { W_D_09: 4 }, answerNotes: { W_D_09: note } });
    assert.deepEqual(work.sections[0].details.map(detail => detail.text), [
      "After an interruption, it usually takes me a while to refocus.", note,
    ]);
  }
});

test("every answer choice renders as prose in all six tones", () => {
  for (const { id: mode, questions } of Object.values(PROTOCOL_MANIFEST)) {
    for (const q of questions) {
      if (q.type === "pairedChoice") {
        assert.deepEqual(q.options?.map(getOptionValue), [q.leftLabel, q.rightLabel, "Both are true", "Neither fits"]);
      }
      const options = q.options?.map(option => ({
        value: q.type === "multiSelect" ? [getOptionValue(option)] : getOptionValue(option),
        expected: getOptionManualMeaning(option),
      })) ?? (q.type === "scale" ? [{ value: 3, expected: "." }] : [{ value: "my own words", expected: "my own words" }]);

      for (const { value, expected } of options) {
        for (const tone of tones) {
          const manual = composeManual({
            ...draft, mode, tone, answers: { [q.id]: value }, visibilityByQuestion: { [q.id]: "share" },
          }, { viewMode: "included" });
          const text = manual.sections[0]?.details[0]?.text;
          const context = `${q.id} (${tone}, ${value}) → ${text}`;
          assert.ok(text?.includes(expected), context);
          if (text.includes("\n")) assert.ok(text.endsWith(expected), context);
          else assert.match(text, /^[A-Z].*[.!?]$/, context);
          if (q.type === "scale") assert.doesNotMatch(text, /out of 5|\b[1-5] = /, context);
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
  assert.deepEqual(manual.sections[0].details, [{ text: "Let us try again.", isPrivate: false }]);
  assert.deepEqual(manual.recognitionSummaries, composeManual({
    ...state, answers: { M_M_04: "recover" },
  }, { viewMode: "included" }).recognitionSummaries);
  assert.equal(manual.updatedAt, state.updatedAt);
  assert.equal(manual.id, `manual-me-${state.updatedAt}`);
  const empty = composeManual(state, { viewMode: "included", excludedSections: ["connection", "tension", "rhythm"] });
  assert.deepEqual(empty.sections, []);
  assert.deepEqual(empty.recognitionSummaries, []);
  assert.equal(empty.atAGlance, "");
  assert.equal(composeManual(SAMPLE_PERSONAL_STATE).hiddenCount, 0);
});

test("recognition uses only explicit, visible choices and never guesses from free text", () => {
  const state: ManualState = {
    ...draft,
    mode: "work",
    answers: { W_M_01: "pre_read", W_M_02: "direct_private", W_M_09: "I dislike quiet spaces." },
    visibilityByQuestion: { W_M_09: "share" },
  };
  const included = composeManual(state, { viewMode: "included" });
  assert.deepEqual(included.recognitionSummaries, ["This intro is about what gets misread."]);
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
    assert.deepEqual(shared.recognitionSummaries, ["This intro is about what helps us get along."]);
    assert.equal(shared.audience, "the two of us");
    assert.equal(composeManual({ ...SAMPLE_STATES_BY_MODE.talk, tone }).audience, "a hard conversation");
  }
});
