import assert from "node:assert/strict";
import { test } from "node:test";
import { createPreloadOnce } from "./preloadOnce";

test("createPreloadOnce reuses the same in-flight load", async () => {
  let calls = 0;
  const preload = createPreloadOnce(async () => {
    calls += 1;
    return { loaded: true };
  });

  const first = preload();
  const second = preload();

  assert.equal(first, second);
  assert.deepEqual(await first, { loaded: true });
  assert.equal(calls, 1);
});

test("a rejected preload does not poison later navigation", async () => {
  let attempts = 0;
  const preload = createPreloadOnce(async () => {
    if (++attempts === 1) throw new Error("Offline");
    return "loaded";
  });
  await assert.rejects(preload(), /Offline/);
  assert.equal(await preload(), "loaded");
  assert.equal(attempts, 2);
});
