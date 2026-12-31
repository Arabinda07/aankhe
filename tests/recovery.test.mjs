import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdir, readFile } from "node:fs/promises";
import { after, before, test } from "node:test";
import { chromium } from "playwright";
import { createServer } from "vite";
import { decodeState, encodeState } from "../src/lib/stateCompression.ts";
import { createDefaultManualState } from "../src/lib/manualWorkspace.ts";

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

test("an empty shared intro offers a way out without promising an export", async t => {
  const page = await open(t);
  await page.goto("/manual/talk#s=" + encodeState(createDefaultManualState("talk")));
  await page.locator("[data-shared-intro]").waitFor();
  assert.match(await page.locator("main").innerText(), /ask the sender/i);
  assert.equal(await page.getByRole("button", { name: "Review & export" }).count(), 0);
  await press(page, "Start an intro");
  await page.locator("#onboarding").waitFor();
});

test("a broken link can be dismissed without losing the current answer", async t => {
  const page = await open(t);
  await page.goto("/manual/talk#s=bad");
  await page.getByRole("button", { name: "Dismiss" }).waitFor();
  assert.match(await page.getByRole("alert").innerText({ timeout: 2000 }), /full link/);
  const answer = page.locator("[aria-labelledby^=question-]:is(input,textarea)");
  await answer.fill("Keep this draft");
  await press(page, "Dismiss");
  assert.equal(new URL(page.url()).hash, "");
  assert.equal(await answer.inputValue(), "Keep this draft");
});

test("an interrupted page load can retry the same route", async t => {
  const page = await browser.newPage({ baseURL: server.resolvedUrls.local[0] });
  t.after(() => page.close());
  await page.route("**/InfoPages.tsx*", route => route.abort(), { times: 1 });
  await page.goto("/privacy");
  await page.getByRole("alert").filter({ hasText: /couldn’t open/ }).waitFor({ timeout: 5000 });
  await press(page, "Reload page");
  await page.getByRole("heading", { name: "Privacy", exact: true }).waitFor({ timeout: 5000 });
  assert.equal(new URL(page.url()).pathname, "/privacy");
});

test("a missing preview module leaves the draft available for backup", async t => {
  const page = await browser.newPage({ baseURL: server.resolvedUrls.local[0], reducedMotion: "reduce" });
  t.after(() => page.close());
  await page.route("**/ArtifactStudio.tsx*", route => route.abort());
  await page.goto("/manual/talk");
  const answer = page.locator("[aria-labelledby^=question-]:is(input,textarea)");
  await answer.fill("Keep this draft");
  await press(page, "Preview intro");
  await page.getByRole("alert").filter({ hasText: /preview/i }).waitFor({ timeout: 3000 });
  await page.getByRole("button", { name: "Download backup" }).waitFor();
  await press(page, "Back to answers");
  assert.equal(await answer.inputValue(), "Keep this draft");
});

test("StrictMode handles valid, invalid and valid manual routes in one document", async t => {
  const page = await open(t);
  await page.evaluate(() => {
    window.sameDocument = true;
    history.pushState({ idx: 1 }, "", "/manual/unknown");
    dispatchEvent(new PopStateEvent("popstate", { state: history.state }));
  });
  await page.locator("#onboarding").waitFor();
  await page.goBack();
  await page.locator("[data-manual-builder]").waitFor();
  assert.equal(await page.evaluate(() => window.sameDocument), true);
});

test("opening a note does not steal focus back from the next action", async t => {
  const page = await open(t);
  await press(page, "Leave this question");
  const skip = page.getByRole("button", { name: "Not ready yet" });
  await page.getByRole("button", { name: "Add a note" }).evaluate(async (button, next) => {
    button.click();
    await Promise.resolve();
    next.focus();
    await new Promise(resolve => requestAnimationFrame(resolve));
  }, await skip.elementHandle());
  assert.ok(await skip.evaluate(el => el === document.activeElement));
});

test("keyboard skips, note-only progress, backup, review and shared intro agree", async t => {
  const page = await open(t);
  const answer = page.locator("[aria-labelledby^=question-]:is(input,textarea)");
  const note = page.getByLabel("Note (optional)");
  const progress = page.getByLabel("Jump to section").getByRole("button").first();
  await press(page, "Leave this question");
  const warning = page.getByText("Either choice clears your answer and note.");
  assert.equal(await warning.count(), 0);
  await answer.fill("temporary");
  await warning.waitFor();
  await press(page, "Add a note");
  await note.fill("Keep this nuance");
  await answer.clear();
  await warning.waitFor();
  await page.locator("[aria-controls=sections]").press("Enter");
  assert.match(await progress.innerText(), /1\/2/);
  await page.locator("[aria-controls=sections]").press("Enter");
  await press(page, "Continue");
  await press(page, "Skip");
  await press(page, "Previous");
  await press(page, "Previous");
  assert.equal(await note.inputValue(), "Keep this nuance");
  assert.ok(await page.locator("h1:focus").count());
  await page.locator("[aria-controls=sections]").press("Enter");
  await press(page, "Next unanswered");
  await page.getByRole("heading", { name: /What would you like them to do/ }).waitFor();
  await page.getByRole("textbox").first().fill("discard");
  await press(page, "Add a note");
  await note.fill("discard this note");
  await press(page, "Leave this question");
  await press(page, "Not ready yet");
  await page.getByText("Draft backup", { exact: true }).press("Enter");
  const download = page.waitForEvent("download");
  await press(page, "Download backup");
  const path = await (await download).path();
  const state = JSON.parse(await readFile(path, "utf8")).state;
  assert.deepEqual(state.answers, {});
  assert.deepEqual(state.answerNotes, { T_M_01: "Keep this nuance" });
  assert.equal(state.visibilityByQuestion.T_M_06, "private");
  page.once("dialog", d => d.accept());
  await page.locator("input[type=file]").setInputFiles({ name: "draft.json", mimeType: "application/json", buffer: await readFile(path) });
  await page.getByText("Draft restored in Memory Mode.").waitFor();
  assert.equal(await note.inputValue(), "Keep this nuance");
  await page.locator("[aria-controls=sections]").press("Enter");
  assert.match(await progress.innerText(), /1\/2/);
  await press(page, "Preview intro");
  await page.getByText(/Keep this nuance/).first().waitFor();
  await press(page, "Change what’s included");
  await page.getByRole("button", { name: /Review individual answers/ }).click();
  await page.locator("#answer-review-panel").getByText("Note: Keep this nuance").waitFor();
  await press(page, "Done");
  await page.evaluate(() => Object.defineProperty(navigator, "clipboard", {
    value: { async writeText(text) { window.copied = text; } },
  }));
  await press(page, "Share");
  await press(page, "Copy link");
  await press(page, "Close");
  const link = await page.evaluate(() => window.copied);
  assert.deepEqual(decodeState(new URL(link).hash.slice(3)).answerNotes, state.answerNotes);
  assert.match(await page.locator("main").innerText(), /Keep this nuance/);
  await mkdir("coverage/recovery", { recursive: true });
  const pdf = "coverage/recovery/short-intro.pdf";
  await page.pdf({ path: pdf });
  const text = execFileSync("pdftotext", ["-enc", "UTF-8", pdf, "-"], { encoding: "utf8", windowsHide: true });
  assert.match(text, /Keep this nuance/);
  assert.equal(text.trim().split("\f").length, 1, "A short intro should fit on one page");
  assert.doesNotMatch(text, /discard|temporary/);
});

test("a refused history write cannot unmount the draft during a privacy change", async t => {
  const page = await open(t);
  await page.locator("[aria-labelledby^=question-]:is(input,textarea)").fill("keep this answer");
  await press(page, "Preview intro");
  await press(page, "Change what’s included");
  await press(page, "Done");
  await press(page, "URL Mode");
  await press(page, "Turn on URL Mode");
  await press(page, "Change what’s included");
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
  assert.equal(await page.locator("[aria-labelledby^=question-]:is(input,textarea)").inputValue(), "keep this answer");
});

test("an invalid backup preserves a note-only answer until explicitly cleared", async t => {
  const page = await open(t);
  await press(page, "Add a note");
  const note = page.getByLabel("Note (optional)");
  await note.fill("Local nuance");
  await page.getByText("Draft backup", { exact: true }).press("Enter");
  await page.locator("input[type=file]").setInputFiles({
    name: "invalid.json", mimeType: "application/json", buffer: Buffer.from("{"),
  });
  await page.getByRole("alert").waitFor();
  assert.equal(await note.inputValue(), "Local nuance");
  await press(page, "Leave this question");
  await press(page, "Doesn’t apply");
  await press(page, "Previous");
  assert.equal(await note.count(), 0);
  assert.ok(await page.getByRole("button", { name: "Continue", exact: true }).isDisabled());
  await press(page, "Add a note");
  await note.fill("Replacement");
  await page.getByText("Visibility: Hide", { exact: true }).waitFor();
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
  const answer = page.locator("[aria-labelledby^=question-]:is(input,textarea)");
  await answer.fill("new answer");
  const dialog = page.waitForEvent("dialog", { timeout: 4000 });
  await page.evaluate(() => window.finishImport());
  const prompt = await dialog;
  await prompt.dismiss();
  assert.match(prompt.message(), /Replace this intro/);
  assert.equal(await answer.inputValue(), "new answer");
});
