import assert from "node:assert/strict";
import test from "node:test";
import LZString from "lz-string";
import { composeManual } from "./manualComposer.ts";
import { createDefaultManualState, parseManualStateBackup, serializeManualStateBackup } from "./manualWorkspace.ts";
import { getOptionValue, PROTOCOL_MANIFEST } from "./protocolManifest.ts";
import { SAMPLE_STATES_BY_MODE } from "./sampleState.ts";
import type { ManualState } from "./schemaTypes.ts";
import { clearStateFromHash, decodeState, encodeState, generateSharedUrl, writeStateToHash } from "./stateCompression.ts";
import { createShareSafeState } from "./visibilityPolicy.ts";

const ids = ["T_M_01", "T_M_02", "T_M_03", "T_M_07", "T_M_12"];
const onboarding = { recipient: "two people", misunderstanding: "topic marker", depth: "manual" } as const;
const draft = createDefaultManualState("talk", "url", onboarding);
for (const id of [...ids, "T_M_04", "T_M_05"]) {
  draft.answers[id] = `Answer ${id}. Keep sentence two for ${id}.`;
  draft.answerNotes![id] = `Note ${id}. More text for ${id}.`;
  draft.visibilityByQuestion[id] = "share";
}
draft.visibilityByQuestion.T_M_04 = "private";
draft.visibilityByQuestion.T_M_05 = "hide";

const location = new URL("https://parichay.test/manual/talk?keep=1");
const routerState = { key: "abc", idx: 3, usr: { onboarding } };
globalThis.window = {
  location,
  history: {
    state: routerState,
    replaceState(state: unknown, _title: string, url: string) {
      assert.equal(state, routerState);
      location.href = new URL(url, location).href;
    },
  },
} as unknown as Window & typeof globalThis;

test("raw link, synced address, preview and reopened editor expose exactly the selected responses", () => {
  const cases: [Partial<ManualState>, string[], "full" | "summary"][] = [
    [{}, ids, "full"],
    [{ excludedSections: ["perspective"] }, ids.filter(id => id !== "T_M_02"), "full"],
    [{ artifactFormat: "summary" }, ids.slice(0, 3), "summary"],
    [{ artifactFormat: "summary", excludedSections: ["preparation"] }, ids.slice(1, 4), "summary"],
    [{ artifactFormat: "private", lastPublicFormat: "summary" }, ids.slice(0, 3), "summary"],
    [{ artifactFormat: "private", lastPublicFormat: "full" }, ids, "full"],
    [{ artifactFormat: "private" }, ids.slice(0, 3), "summary"],
    [{ tone: "shorter" }, ids, "full"],
    [{ excludedSections: PROTOCOL_MANIFEST.talk.sections.map(s => s.id) }, [], "full"],
    [{ excludedSections: [] }, ids, "full"],
    [{ answers: {}, answerNotes: { T_M_07: "Only a note" } }, ["T_M_07"], "full"],
  ];
  for (const [patch, allowed, format] of cases) {
    const state = { ...draft, ...patch };
    const before = location.href;
    const link = new URL(generateSharedUrl(state));
    assert.equal(location.href, before);
    assert.equal(link.search, "");
    writeStateToHash(state);
    assert.equal(location.search, "?keep=1");
    assert.equal(location.hash, link.hash);
    // Do not rely on the reader's second privacy filter to catch encoder leaks.
    const encoded = link.hash.slice(3);
    assert.ok(encoded.startsWith("~1."));
    const raw = JSON.parse(LZString.decompressFromEncodedURIComponent(encoded.slice(3)));
    assert.deepEqual(raw, [
      "talk", state.updatedAt, allowed.map(id => [id, state.answers[id] ?? null, state.answerNotes![id]]),
      format === "summary" ? 1 : 0, state.tone ?? null,
      [onboarding.depth, onboarding.recipient, format === "full" ? onboarding.misunderstanding : ""],
    ]);
    const answers = Object.fromEntries(allowed.filter(id => id in state.answers).map(id => [id, state.answers[id]]));
    const notes = Object.fromEntries(allowed.map(id => [id, state.answerNotes![id]]));
    const preview = composeManual(state, { viewMode: "included" });
    assert.equal(preview.shareableCount, allowed.length);
    const prose = preview.sections.flatMap(section => section.details.map(d => d.text)).join("\n");
    for (const value of Object.values(answers)) assert.ok(prose.includes(String(value)));
    for (const note of Object.values(notes)) assert.ok(prose.includes(String(note)));
    const reader = decodeState(encoded);
    assert.ok(reader);
    assert.deepEqual(composeManual(reader).sections, preview.sections);
    assert.deepEqual(composeManual(reader).recognitionSummaries, preview.recognitionSummaries);
    const edited = parseManualStateBackup(serializeManualStateBackup({ ...reader, artifactFormat: "full" })).state;
    assert.deepEqual(edited?.answers, answers);
    assert.deepEqual(edited?.answerNotes, notes);
    clearStateFromHash();
    assert.equal(location.href, "https://parichay.test/manual/talk?keep=1");
  }
});

test("a private file restores exclusions, hidden responses, notes and the last public format", () => {
  const state: ManualState = { ...draft, artifactFormat: "private", lastPublicFormat: "summary", excludedSections: ["perspective"] };
  const { state: restored } = parseManualStateBackup(serializeManualStateBackup(state));
  assert.ok(restored);
  assert.deepEqual(restored, { ...state, storageMode: "memory" });
  assert.equal(encodeState(restored), encodeState(state));
  restored.excludedSections = [];
  restored.artifactFormat = "full";
  assert.equal(encodeState(restored), encodeState(draft));
});

test("old links and v1 backups accept all input types and paired-choice labels", () => {
  for (const sample of Object.values(SAMPLE_STATES_BY_MODE)) {
    const json = JSON.stringify(sample);
    assert.deepEqual(parseManualStateBackup(json).state?.answers, sample.answers);
    assert.deepEqual(parseManualStateBackup(JSON.stringify({ schema: "parichay.manual.v1", state: sample })).state?.answers, sample.answers);
    const legacy: ManualState = {
      ...sample, storageMode: "url", onboarding: { ...onboarding, depth: "deep" }, answers: {}, visibilityByQuestion: {},
    };
    for (const q of PROTOCOL_MANIFEST[sample.mode].questions) {
      legacy.visibilityByQuestion[q.id] = "share";
      legacy.answers[q.id] = q.type === "scale" ? 5 : q.type === "multiSelect" ? q.options!.map(getOptionValue) :
        q.type === "pairedChoice" ? "Both are true" : q.type === "select" ? getOptionValue(q.options![0]) : "Łódź";
    }
    const oldLink = LZString.compressToEncodedURIComponent(JSON.stringify(legacy));
    const reader = decodeState(oldLink);
    assert.equal(reader?.storageMode, "memory");
    assert.deepEqual(reader?.answers, legacy.answers);
    assert.deepEqual(decodeState(encodeState(legacy)), reader);
  }
});

test("new share links are at least 20% shorter for all four samples", () => {
  for (const sample of Object.values(SAMPLE_STATES_BY_MODE)) {
    const oldLink = LZString.compressToEncodedURIComponent(JSON.stringify(createShareSafeState(sample)));
    const newLink = encodeState(sample);
    assert.ok(newLink.length <= oldLink.length * 0.8, `${sample.mode}: ${oldLink.length} → ${newLink.length}`);
    assert.deepEqual(decodeState(newLink), decodeState(oldLink));
  }
});

test("compact links reject invalid response rows, values, and metadata", () => {
  for (const rows of [
    {},
    [["T_M_01", "one"], ["T_M_01", "two"]],
    [["__proto__", "unknown"]],
    [["T_M_01", null]],
    [["T_M_01", 3]],
    [["T_M_01", "answer", null]],
    [["T_M_01", "answer", "note", "unknown field"]],
  ]) {
    const compact = LZString.compressToEncodedURIComponent(JSON.stringify(["talk", draft.updatedAt, rows, 0, null, null]));
    assert.equal(decodeState("~1." + compact), null);
  }
  const compact = encodeState(draft).slice(3);
  assert.equal(decodeState("~2." + compact), null);
  assert.equal(decodeState(compact), null);
});

test("legacy empty values are pruned without losing a private note or a note-only response", () => {
  const state = { ...createDefaultManualState(), answers: { M_M_01: [], M_M_05: "  " },
    answerNotes: { M_M_01: "Kept note", M_M_05: "Private note", M_M_03: " \n " } };
  const parsed = parseManualStateBackup(JSON.stringify(state)).state;
  assert.ok(parsed);
  assert.deepEqual(parsed.answers, {});
  assert.deepEqual(parsed.answerNotes, { M_M_01: "Kept note", M_M_05: "Private note" });
  assert.equal(composeManual(parsed).answeredCount, 2);
  assert.deepEqual(decodeState(encodeState(parsed))?.answerNotes, { M_M_01: "Kept note" });
});

test("malformed JSON, unknown schemas and corrupted or oversized links fail closed", () => {
  for (const text of ["", "{", "null", "42", "[]", '"abc"', "{}"]) {
    assert.equal(decodeState(LZString.compressToEncodedURIComponent(text)), null);
    assert.equal(parseManualStateBackup(text).ok, false);
  }
  for (const schema of ["parichay.manual.v2", null, 1]) {
    assert.equal(parseManualStateBackup(JSON.stringify({ schema, state: draft })).ok, false);
    assert.equal(parseManualStateBackup(JSON.stringify({ schema, ...draft })).ok, false);
  }
  for (const malformed of ["", "%%%", "AA", "invalid", encodeState(draft).padEnd(65537, "A")]) {
    assert.equal(decodeState(malformed), null);
  }
  const large = { ...draft, answers: { T_M_01: Array.from({ length: 20000 }, (_, i) => String.fromCharCode(256 + i)).join("") } };
  assert.ok(encodeState(large).length > 65536);
  assert.equal(generateSharedUrl(large), "");
  assert.throws(() => writeStateToHash(large));
  assert.deepEqual(parseManualStateBackup(serializeManualStateBackup(large)).state?.answers, large.answers);
});

test("links and backups both reject invalid maps, ids, question values and metadata", () => {
  const base = createDefaultManualState();
  const reject = (patch: object) => {
    const json = JSON.stringify({ ...base, ...patch });
    assert.equal(decodeState(LZString.compressToEncodedURIComponent(json)), null, json);
    const result = parseManualStateBackup(json);
    assert.ok(!result.ok && result.error && !result.state, json);
  };
  for (const field of ["answers", "answerNotes", "visibilityByQuestion"]) {
    for (const value of [null, false, "bad", [], 5]) reject({ [field]: value });
    for (const key of ["__proto__", "constructor", "prototype", "T_M_01", "M_D_01", "unknown"]) {
      reject({ [field]: { [key]: "share" } });
    }
  }
  for (const value of ["0", "2026-02-30T00:00:00Z", "not-a-date", 1, null]) reject({ updatedAt: value });
  for (const patch of [
    { mode: "constructor" }, { mode: "foreign" }, { storageMode: "persistent" }, { artifactFormat: "public" },
    { tone: "other" }, { lastPublicFormat: "private" }, { excludedSections: ["message"] }, { excludedSections: "rhythm" },
    { onboarding: [] }, { onboarding: { ...onboarding, depth: "invalid" } }, { onboarding: { ...onboarding, recipient: 1 } },
    { onboarding: { ...onboarding, misunderstanding: null } }, { answerNotes: { M_M_01: [] } },
    { visibilityByQuestion: { M_M_01: "included" } }, { answers: { M_M_05: 2 } }, { answers: { M_M_02: "unknown" } },
  ]) reject(patch);
  for (const value of [0, 6, 2.5, "3", null]) reject({ answers: { M_M_08: value } });
  for (const value of ["space", ["space", "space"], ["space", "invalid"], [1]]) reject({ answers: { M_M_01: value } });
});

test("mutated links either fail closed or produce stable, renderable public drafts", () => {
  const legacy = LZString.compressToEncodedURIComponent(JSON.stringify(draft));
  for (const link of [legacy, encodeState(draft)]) {
    for (let i = 0; i < link.length; i += 7) {
      const replacement = link[i] === "A" ? "B" : "A";
      for (const mutation of [link.slice(0, i), link.slice(0, i) + replacement + link.slice(i + 1)]) {
        const state = decodeState(mutation);
        if (!state) continue;
        assert.equal(state.storageMode, "memory");
        assert.ok(Object.values(state.visibilityByQuestion).every(value => value === "share"));
        assert.deepEqual(decodeState(encodeState(state)), state);
        assert.equal(composeManual(state).privateCount, 0);
      }
    }
  }
});
