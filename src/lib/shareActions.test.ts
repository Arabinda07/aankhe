import assert from "node:assert/strict";
import test from "node:test";
import { shareMessageForMode } from "./shareActions.ts";

test("personal modes use the easier-to-write line and work stays practical", () => {
  assert.equal(shareMessageForMode("me"), "This was easier to write than to say.");
  assert.equal(shareMessageForMode("work"), "Here’s a note about working with me.");
});
