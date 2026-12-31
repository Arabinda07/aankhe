import assert from "node:assert/strict";
import { test } from "node:test";
import { createPosters } from "../src/lib/createPosters.ts";

test("portrait posters paginate long answers and keep each answer in order", async (t) => {
  const pages = [];
  let lines = [];
  const canvas = {
    getContext: () => ({
      measureText: (text) => ({ width: [...text].length * 20 }),
      fillRect() {},
      fillText(text, x, y) { lines.push({ text, x, y }); },
    }),
    toBlob(callback, type) {
      assert.equal(type, "image/png");
      assert.equal(this.width, 1080);
      assert.equal(this.height, 1350);
      pages.push(lines);
      lines = [];
      callback(new Blob([], { type }));
    },
  };
  const original = Object.getOwnPropertyDescriptor(globalThis, "document");
  Object.defineProperty(globalThis, "document", {
    configurable: true,
    value: { createElement: () => canvas, fonts: { load: async () => [] } },
  });
  t.after(() => original
    ? Object.defineProperty(globalThis, "document", original)
    : Reflect.deleteProperty(globalThis, "document"));

  const answer = Array.from({ length: 100 }, (_, i) => "Line " + i).join("\n");
  const manual = {
    title: "Private copy",
    artifactFormat: "private",
    updatedAt: "2026-12-31T00:00:00.000Z",
    audience: "me",
    sections: [{
      title: "What matters",
      details: [{ text: answer, isPrivate: true }, { text: "📝".repeat(100), isPrivate: false }],
    }],
    recognitionSummaries: ["A final thought."],
  };
  const blobs = await createPosters(manual, "me");
  assert.ok(blobs.length > 1);
  assert.equal(blobs.length, pages.length);
  assert.ok(pages.every((page) => page.some((line) => line.text === "PRIVATE COPY")));
  const text = pages.flat().map((line) => line.text);
  assert.deepEqual(text.filter((line) => /^Line \d+$/.test(line)), answer.split("\n"));
  assert.equal(text.filter((line) => line.startsWith("📝")).join(""), "📝".repeat(100));
  assert.ok(text.includes("A final thought."));
  assert.ok(pages.flat().every(({ y }) => y >= 0 && y < 1350));
});
