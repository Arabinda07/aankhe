// Checks for brand rules that AGENTS.md used to state only as a QA checklist.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const sources = [
  ...readdirSync("src", { recursive: true, encoding: "utf8" })
    .map((file) => join("src", file))
    .filter((file) => /\.(tsx?|css)$/.test(file) && !file.endsWith(".test.ts")),
  "index.html",
];

function assertAbsent(pattern: RegExp, rule: string, files = sources) {
  const hits = files.flatMap((file) =>
    readFileSync(file, "utf8")
      .split("\n")
      .flatMap((line, i) => (pattern.test(line) ? [`${file}:${i + 1}`] : [])),
  );
  assert.deepEqual(hits, [], rule);
}

test("icons are Phosphor, not Lucide", () => {
  assertAbsent(/lucide/i, "use Phosphor icons", [...sources, "package.json"]);
});

test("Inter is not used", () => {
  assertAbsent(/\bInter\b/, "use Geist or Source Serif 4");
});

test("no emojis", () => {
  assertAbsent(/(?![\u00a9\u00ae\u2122])\p{Extended_Pictographic}/u, "no emojis");
});

test("no botanical or sage naming and no green palette classes", () => {
  assertAbsent(/\b(botanical|sage)\b|-(green|emerald|lime|teal)-\d/i, "Parichay is not a green brand");
});

test("components take colours from tokens, not hex literals", () => {
  assertAbsent(
    /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b/i,
    "use a semantic token",
    sources.filter((file) => /\.tsx?$/.test(file)),
  );
});
