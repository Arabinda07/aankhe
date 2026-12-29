import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import { after, before, test } from "node:test";
import { chromium } from "playwright";
import { createServer } from "vite";
import { decodeState } from "../src/lib/stateCompression.ts";

let server, browser;
before(async () => {
  // Exercise React's development StrictMode checks on route changes.
  server = await createServer({ server: { host: "127.0.0.1", port: 0, hmr: false, watch: null } });
  await server.listen();
  browser = await chromium.launch();
});
after(async () => {
  await browser?.close();
  await server?.close();
});

async function open(t) {
  const page = await browser.newPage({ baseURL: server.resolvedUrls.local[0], reducedMotion: "reduce" });
  page.setDefaultTimeout(30000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", msg => { if (msg.type() === "error") errors.push(msg.text()); });
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
  });
  await page.goto("/manual/talk");
  await page.locator("[data-manual-builder]").waitFor();
  return page;
}
const press = (page, name) => page.getByRole("button", { name, exact: true }).last().press("Enter");

test("StrictMode handles valid, invalid and valid manual routes in one document", async t => {
  const page = await open(t);
  await page.evaluate(() => {
    window.sameDocument = true;
    history.pushState({ idx: 1 }, "", "/manual/unknown");
    dispatchEvent(new PopStateEvent("popstate", { state: history.state }));
  });
  await page.getByRole("heading", { name: "Your story always ready." }).waitFor();
  await page.goBack();
  await page.locator("[data-manual-builder]").waitFor();
  assert.equal(await page.evaluate(() => window.sameDocument), true);
});

test("keyboard skips, note-only progress, backup, review and shared intro agree", async t => {
  const page = await open(t);
  const answer = page.getByPlaceholder("Type your answer...");
  const note = page.getByLabel("Nuance (optional)");
  const progress = page.getByLabel("Jump to section").getByRole("button").first();
  await answer.fill("temporary");
  await press(page, "Add nuance");
  await note.fill("Keep this nuance");
  await answer.clear();
  assert.match(await progress.innerText(), /1\/2/);
  await press(page, "Continue");
  await press(page, "Skip");
  await press(page, "Previous");
  await press(page, "Previous");
  assert.equal(await note.inputValue(), "Keep this nuance");
  await press(page, "Next unanswered");
  await page.getByRole("heading", { name: /valid concern/ }).waitFor();
  await page.getByRole("textbox").first().fill("discard");
  await press(page, "Add nuance");
  await note.fill("discard this note");
  await press(page, "Not ready to answer this");
  const download = page.waitForEvent("download");
  await press(page, "Save private file");
  const path = await (await download).path();
  const state = JSON.parse(await readFile(path, "utf8")).state;
  assert.deepEqual(state.answers, {});
  assert.deepEqual(state.answerNotes, { T_M_01: "Keep this nuance" });
  assert.equal(state.visibilityByQuestion.T_M_02, "private");
  page.once("dialog", d => d.accept());
  await page.locator("input[type=file]").setInputFiles({ name: "draft.json", mimeType: "application/json", buffer: await readFile(path) });
  await page.getByText("Draft restored in Memory Mode.").waitFor();
  assert.equal(await note.inputValue(), "Keep this nuance");
  assert.match(await progress.innerText(), /1\/2/);
  await press(page, "Preview intro");
  await page.getByText(/Keep this nuance/).first().waitFor();
  await press(page, "Review sharing");
  await page.getByRole("button", { name: /Review individual answers/ }).click();
  await page.locator("#answer-review-panel").getByText("In my words: Keep this nuance").waitFor();
  await press(page, "Continue to Send / Export");
  const link = await page.getByLabel("Included link").inputValue();
  assert.deepEqual(decodeState(new URL(link).hash.slice(3)).answerNotes, state.answerNotes);
  assert.match(await page.locator("main").innerText(), /Keep this nuance/);
  const text = execFileSync("pdftotext", ["-", "-"], { input: await page.pdf(), encoding: "utf8", windowsHide: true });
  assert.match(text, /Keep this nuance/);
  assert.equal(text.trim().split("\f").length, 1, "A short intro should fit on one page");
  assert.doesNotMatch(text, /discard|temporary/);
});

test("a refused history write cannot unmount the draft during a privacy change", async t => {
  const page = await open(t);
  await page.getByPlaceholder("Type your answer...").fill("keep this answer");
  await press(page, "Preview intro");
  await press(page, "Review sharing");
  await press(page, "Continue to Send / Export");
  await press(page, "Turn on URL Mode");
  await press(page, "Review sharing");
  await page.getByRole("button", { name: /Review individual answers/ }).click();
  await page.locator("#edit-T_M_01").click();
  await page.evaluate(() => {
    history.replaceState = () => { throw new DOMException("Blocked", "SecurityError"); };
  });
  await page.locator("#answer-review-panel").getByRole("radio", { name: "Private" }).click();
  await page.getByRole("alert").filter({ hasText: /Do not share/ }).waitFor({ timeout: 3000 });
  await page.evaluate(() => delete history.replaceState);
  await press(page, "Clear old link");
  assert.equal(new URL(page.url()).hash, "");
  await press(page, "Back to answers");
  assert.equal(await page.getByPlaceholder("Type your answer...").inputValue(), "keep this answer");
});

test("a pending file read cannot replace a newly started answer without confirmation", async t => {
  const page = await open(t);
  await page.evaluate(() => {
    const read = FileReader.prototype.readAsText;
    FileReader.prototype.readAsText = function (file) {
      window.finishImport = () => read.call(this, file);
    };
  });
  const state = {
    mode: "talk", answers: { T_M_01: "old answer" }, visibilityByQuestion: {},
    updatedAt: new Date().toISOString(),
  };
  await page.locator('input[type="file"]').setInputFiles({
    name: "older.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(state)),
  });
  const answer = page.getByPlaceholder("Type your answer...");
  await answer.fill("new answer");
  const dialog = page.waitForEvent("dialog", { timeout: 4000 });
  await page.evaluate(() => window.finishImport());
  const prompt = await dialog;
  await prompt.dismiss();
  assert.match(prompt.message(), /Replace this intro/);
  assert.equal(await answer.inputValue(), "new answer");
});
