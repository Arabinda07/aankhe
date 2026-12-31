import assert from "node:assert/strict";
import test from "node:test";
import {
  ARTIFACT_FORMAT_OPTIONS,
  ARTIFACT_TONE_OPTIONS,
  createArtifactStudioPolicy,
  toggleExcludedSection,
} from "./artifactStudioPolicy.ts";
import { createDefaultManualState, createManualWorkspace, type ManualWorkspaceActions } from "./manualWorkspace.ts";
import type { ManualState } from "./schemaTypes.ts";
import { getURLSizeCategory } from "./urlSize.ts";
import { decodeState } from "./stateCompression.ts";

const noopActions: ManualWorkspaceActions = {
  updateExcludedSections: () => {},
  updateAnswer: () => {},
  clearAnswer: () => {},
  updateAnswerNote: () => {},
  updateVisibility: () => {},
  updateArtifactFormat: () => {},
  updateTone: () => {},
  updateDepth: () => {},
  setStorageMode: () => {},
};

function installWindowStub() {
  globalThis.window = {
    location: {
      origin: "https://parichay.test",
      pathname: "/manual/me",
      hash: "",
    },
    history: {
      replaceState: () => {},
    },
  } as unknown as Window & typeof globalThis;
}

test("artifact studio policy composes the selected preview and share URL", () => {
  installWindowStub();
  const state: ManualState = {
    ...createDefaultManualState("me", "url"),
    answers: { M_M_10: "write_first" },
    visibilityByQuestion: { M_M_10: "share" },
  };
  const workspace = createManualWorkspace(state, "me", noopActions);

  assert.ok(workspace);

  const policy = createArtifactStudioPolicy(workspace);
  assert.equal(policy.manual.mode, "me");
  assert.match(policy.sharedUrl, /^https:\/\/parichay\.test\/manual\/me#s=/);
  assert.equal(policy.exportMode, "included");
  assert.equal(policy.isSectionExcluded("communication"), false);
});

test("artifact studio policy keeps option vocabularies out of the controls", () => {
  assert.deepEqual(ARTIFACT_FORMAT_OPTIONS.map((option) => option.id), [
    "full",
    "summary",
    "private",
  ]);
  assert.deepEqual(ARTIFACT_TONE_OPTIONS.map((option) => option.id), [
    "default",
    "softer",
    "direct",
    "warmer",
    "professional",
    "shorter",
  ]);
});

test("empty and excluded previews never offer an empty share link", () => {
  assert.deepEqual(toggleExcludedSection([], "needs"), ["needs"]);
  assert.deepEqual(toggleExcludedSection(["needs", "pace"], "needs"), ["pace"]);
  const state = createDefaultManualState();
  state.answers.M_M_10 = "write_first";
  state.excludedSections = ["communication"];
  const workspace = createManualWorkspace(state, "me", noopActions);
  assert.ok(workspace);
  const policy = createArtifactStudioPolicy(workspace);
  assert.equal(policy.isSectionExcluded("communication"), true);
  assert.equal(policy.manual.sections.length, 0);
  assert.equal(policy.sharedUrl, "");
});

test("only Private copy exports private answers and switching format restores safe output", () => {
  installWindowStub();
  const state = createDefaultManualState();
  state.answers = { M_M_05: "private-marker", M_M_06: "hidden-marker", M_M_10: "write_first" };
  state.visibilityByQuestion.M_M_06 = "hide";
  for (const format of ["private", "full", "private", "summary"] as const) {
    state.artifactFormat = format;
    const workspace = createManualWorkspace(state, "me", noopActions);
    assert.ok(workspace);
    const policy = createArtifactStudioPolicy(workspace);
    assert.equal(policy.exportMode, format === "private" ? "private" : "included");
    assert.equal(Boolean(policy.sharedUrl), format !== "private");
    const text = JSON.stringify(policy.manual.sections);
    assert.doesNotMatch(text, /hidden-marker/);
    assert.equal(text.includes("private-marker"), format === "private");
  }
});

test("Private copy keeps the previous summary boundary for the synced address", () => {
  installWindowStub();
  const state = createDefaultManualState("me", "url");
  state.artifactFormat = "private";
  state.lastPublicFormat = "summary";
  state.answers = { M_M_04: "steady", M_M_05: "public", M_M_07: "text_first", M_M_10: "write_first" };
  state.visibilityByQuestion.M_M_05 = "share";
  const workspace = createManualWorkspace(state, "me", noopActions);
  assert.ok(workspace);
  const policy = createArtifactStudioPolicy(workspace);
  assert.equal(policy.manual.sections.length, 4);
  assert.equal(policy.sharedUrl, "");
  const address = decodeState(workspace.getShareUrl().split("#s=")[1]);
  assert.equal(address?.artifactFormat, "summary");
  assert.equal(Object.keys(address.answers).length, 3);
});

test("QR capacity is measured in UTF-8 bytes at level M", () => {
  assert.equal(getURLSizeCategory("a".repeat(2000)), "safe");
  assert.equal(getURLSizeCategory("a".repeat(2001)), "long");
  assert.equal(getURLSizeCategory("a".repeat(2331)), "long");
  assert.equal(getURLSizeCategory("a".repeat(2332)), "excessive");
  assert.equal(getURLSizeCategory("é".repeat(1166)), "excessive");
});
