import assert from "node:assert/strict";
import { before, after, test } from "node:test";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import { chromium, firefox, webkit } from "playwright";
import { preview } from "vite";
import LZString from "lz-string";
import { createDefaultManualState, serializeManualStateBackup } from "../src/lib/manualWorkspace.ts";
import { encodeState } from "../src/lib/stateCompression.ts";
import { SAMPLE_PERSONAL_STATE, SAMPLE_STATES_BY_MODE } from "../src/lib/sampleState.ts";

const engine = process.env.PLAYWRIGHT_BROWSER ?? "chromium";
let server, browser, baseURL;
before(async () => {
  await mkdir("coverage/sharing", { recursive: true });
  server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
  baseURL = server.resolvedUrls.local[0];
  browser = await ({ chromium, firefox, webkit })[engine].launch();
});
after(async () => {
  await browser?.close();
  await server?.close();
});

async function open(t, path, width = 1280, reducedMotion = "reduce") {
  const page = await browser.newPage({
    baseURL, viewport: { width, height: 844 }, hasTouch: width < 640,
    reducedMotion,
  });
  page.setDefaultTimeout(30000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", msg => { if (msg.type() === "error") errors.push(msg.text()); });
  t.after(async () => {
    if (!t.passed && !page.isClosed()) await page.screenshot({ path: "coverage/sharing/" + engine + "-failure-" + width + ".png" });
    await page.close();
    assert.deepEqual(errors, []);
  });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { value: {
      async writeText(text) {
        if (window.denyCopy) throw new Error("Clipboard denied");
        window.copied = text;
      },
    } });
  });
  await page.goto(path);
  return page;
}

function draft() {
  const state = createDefaultManualState("talk");
  for (const n of ["01","02","03","04","05","07","12"]) {
    const id = "T_M_" + n;
    state.answers[id] = "marker" + n;
    state.answerNotes[id] = "note" + n;
    state.visibilityByQuestion[id] = n === "04" ? "private" : n === "05" ? "hide" : "share";
  }
  return state;
}

function raw(url) {
  const hash = new URL(url).hash;
  assert.match(hash, /^#s=~1\..+/);
  const payload = JSON.parse(LZString.decompressFromEncodedURIComponent(hash.slice(6)));
  const [, , responses, format] = payload;
  return {
    payload,
    artifactFormat: format === 1 ? "summary" : "full",
    answers: Object.fromEntries(responses.filter(([, answer]) => answer !== null)),
    answerNotes: Object.fromEntries(responses.filter(row => row.length === 3).map(([id, , note]) => [id, note])),
  };
}
const button = (page, name) => page.getByRole("button", { name, exact: typeof name === "string" });
const click = (page, name) => button(page, name).last().click();
const format = (page, name) => page.getByRole("radio", { name }).click();
const review = page => click(page, "Change what’s included");
const send = async page => { await click(page, "Done"); await click(page, "Share"); };
const input = page => page.locator("[aria-labelledby^=question-]:is(input,textarea)");
const upload = (page, state) => page.locator("input[type=file]").setInputFiles({
  name: "test.json", mimeType: "application/json", buffer: Buffer.from(serializeManualStateBackup(state)),
});
async function save(page) {
  if (!(await button(page, "Download backup").count())) {
    if (await button(page, "Preview intro").count()) await click(page, "Preview intro");
    else if (await button(page, "Preview").count()) await click(page, "Preview");
    if (await button(page, "Change what’s included").count()) await review(page);
  }
  if (await button(page, "Draft backup").count()) await click(page, "Draft backup");
  const download = page.waitForEvent("download");
  await click(page, "Download backup");
  return JSON.parse(await readFile(await (await download).path(), "utf8")).state;
}
async function fits(page) {
  const [full, viewport] = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
  assert.ok(full <= viewport, "Page width " + full + " exceeds " + viewport);
}

test("preview and print match the export format and empty versions cannot advance", async t => {
  const page = await open(t, "/manual/talk", 390);
  const state = draft();
  await upload(page, state);
  await page.getByText("Draft restored in Memory Mode.").waitFor();
  await click(page, "Preview");
  await button(page, "Change what’s included").first().waitFor();
  assert.equal(await button(page, "Change what’s included").count(), 1);
  assert.doesNotMatch(await page.locator("[data-print-root]").innerText(), /note04|note05/);
  await button(page, "Change what’s included").press("Enter");
  assert.ok(await page.getByRole("radio", { name: /^Full intro/ }).isChecked());
  const summary = page.getByRole("status", { name: "Sharing summary" });
  assert.match(await summary.innerText(), /5 included.*1 private.*1 omitted/s);
  await format(page, /^Summary intro/);
  assert.match(await summary.innerText(), /3 included.*1 private.*3 omitted/s);
  await format(page, /^Private copy/);
  assert.match(await summary.innerText(), /5 included.*1 private.*1 omitted/s);
  await click(page, "Done");
  assert.match(await page.locator("[data-print-root]").innerText(), /note04/);
  assert.doesNotMatch(await page.locator("[data-print-root]").innerText(), /note05/);
  assert.equal(await button(page, "Share").count(), 0);
  await review(page);
  assert.ok(await page.getByRole("radio", { name: /^Private copy/ }).isChecked());
  await button(page, /Sections/).press("Enter");
  const sections = page.getByRole("checkbox");
  for (const section of await sections.all()) await section.press("Space");
  assert.equal(await button(page, "Save private copy").count(), 0);
  assert.match(await summary.innerText(), /0 included.*0 private.*7 omitted/s);
  await format(page, /^Full intro/);
  assert.equal(await button(page, "Download PDF").count(), 0);
  await page.evaluate(() => document.documentElement.style.fontSize = "200%");
  await page.setViewportSize({width: 320, height: 568});
  await fits(page);
  await sections.first().press("Space");
  await click(page, "Done");
  assert.ok(await button(page, "Download PDF").isEnabled());
  await fits(page);
});

test("a private-only draft requires Private copy and has no public delivery actions", async t => {
  const page = await open(t, "/manual/talk", 390);
  const state = draft();
  for (const id of Object.keys(state.answers)) state.visibilityByQuestion[id] = "private";
  await upload(page, state);
  await page.getByText("Draft restored in Memory Mode.").waitFor();
  await click(page, "Preview");
  await review(page);
  for (const name of [/^Full intro/, /^Summary intro/]) {
    await format(page, name);
    assert.equal(await button(page, "Download PDF").count(), 0);
    assert.doesNotMatch(await page.locator("[data-print-root]").textContent(), /marker|note0/);
  }
  await format(page, /^Private copy/);
  await click(page, "Done");
  await button(page, "Save private full-length image").waitFor();
  assert.match(await page.locator("[data-print-root]").innerText(), /note04/);
  assert.equal(await button(page, /Copy link|QR code|message|URL Mode/i).count(), 0);
  assert.equal(new URL(page.url()).hash, "");
});

test("clearing the last answer restores focus and offers a way back", async t => {
  const page = await open(t, "/manual/talk");
  await input(page).fill("Only response");
  await click(page, "Preview intro");
  await review(page);
  const details = button(page, /Review individual answers/);
  await details.press("Enter");
  const edit = page.locator("#edit-T_M_01");
  const response = page.getByText("Only response", { exact: true }).first();
  assert.ok((await edit.boundingBox()).y >= (await response.boundingBox()).y);
  await page.getByRole("button", { name: "Edit answer " + await page.locator("#review-T_M_01-label").innerText() }).waitFor();
  await edit.press("Enter");
  const field = page.locator("#answer-review-panel [aria-labelledby=review-T_M_01-label]");
  assert.ok(await field.evaluate(el => el === document.activeElement));
  await field.fill("");
  await edit.press("Enter");
  assert.ok(await details.evaluate(el => el === document.activeElement));
  assert.equal(await button(page, "Download PDF").count(), 0);
  await button(page, "Back to answers").press("Enter");
  assert.equal(await input(page).inputValue(), "");
});

test("the shared manual opens directly on readable prose with one set of actions", async t => {
  const page = await open(t, "/manual/me#s=" + encodeState(SAMPLE_PERSONAL_STATE));
  const intro = page.locator("[data-shared-intro]");
  const prose = intro.getByText(/give me space and stay nearby quietly/).first();
  await prose.waitFor();
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.getByRole("heading", { level: 1 }).count(), 1);
  assert.equal(await button(page, "Edit a copy").count(), 1);
  assert.equal(await page.getByRole("navigation", { name: "Intro builder" }).count(), 0);
  assert.doesNotMatch(await intro.innerText(), /quiet as distance|enough time to finish the thought/);
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: width === 320 ? 568 : 844 });
    const box = await prose.boundingBox();
    assert.ok(box.y + 30 < page.viewportSize().height, "First line visible at " + width);
    assert.ok(box.width >= Math.min(540, width * .84) && box.width <= 720,
      "Prose width at " + width + " was " + box.width);
    const first = intro.locator("section p").first();
    const heading = await intro.locator("section .type-artifact-heading").first().boundingBox();
    const lead = await first.boundingBox();
    if (width >= 1440) {
      const title = await intro.getByRole("heading", { level: 1 }).boundingBox();
      assert.ok(heading.x + heading.width < lead.x && Math.abs(heading.y - lead.y) < 22);
      assert.ok(Math.abs(lead.x - title.x) < 1, "The prose should align with the title");
    }
    if (width <= 768) assert.ok(heading.y + heading.height <= lead.y);
    const sizes = await intro.locator("section p").evaluateAll(nodes => nodes.map(p => parseFloat(getComputedStyle(p).fontSize)));
    assert.ok(sizes[0] > sizes[1] && sizes[1] >= 18);
    await fits(page);
  }
  await page.setViewportSize({ width: 320, height: 568 });
  await page.evaluate(() => document.documentElement.style.fontSize = "200%");
  await fits(page);
  await page.evaluate(() => document.documentElement.style.removeProperty("font-size"));
  for (const name of ["Download PDF", "Save poster"]) assert.ok(await button(page, name).isVisible());
});

test("summary, exclusions, recipient edits, clipboard and immediate privacy changes", async t => {
  const page = await open(t, "/manual/work?from=qa");
  await upload(page, draft());
  await page.waitForURL("**/manual/talk?from=qa");
  await page.getByText("Draft restored in Memory Mode.").waitFor();
  const memory = page.url();
  const history = await page.evaluate(() => window.history.state);
  assert.equal(await input(page).inputValue(), "marker01");
  await click(page, "Preview intro");
  await review(page);
  await click(page, /Sections/);
  await page.getByRole("checkbox", { name: "How I see it" }).uncheck();
  await format(page, /^Summary intro/);
  await click(page, "Back to answers");
  await page.getByText("Draft backup", { exact: true }).click();
  const local = await save(page);
  assert.deepEqual(local.excludedSections, ["perspective"]);
  assert.deepEqual(local.answers, draft().answers);
  await click(page, "Preview intro");
  await review(page);
  await send(page);
  assert.equal(await page.getByRole("textbox").count(), 0);
  await click(page, "Copy link");
  const url = await page.evaluate(() => window.copied);
  const payload = raw(url);
  assert.deepEqual(Object.values(payload.answers), ["marker01", "marker03", "marker07"]);
  assert.deepEqual(Object.values(payload.answerNotes), ["note01", "note03", "note07"]);
  assert.doesNotMatch(JSON.stringify(payload), /(?:marker|note)(?:02|04|05|12)/);
  assert.equal(await button(page, "Copy message + link").isVisible(), false);
  await click(page, "Add a message");
  await click(page, "No rush");
  await click(page, "Copy message + link");
  assert.equal(await page.evaluate(() => window.copied), "I wrote this before we talk. There’s no rush to reply.\n" + url);
  assert.equal(page.url(), memory);
  await page.evaluate(() => window.denyCopy = true);
  await click(page, "Copy link");
  await page.getByText(/Copy failed. Select/).waitFor();
  assert.equal(await page.getByRole("textbox").inputValue(), url);
  assert.equal(page.url(), memory);
  await click(page, "Close");
  await click(page, "URL Mode");
  await click(page, "Turn on URL Mode");
  assert.deepEqual(raw(page.url()), payload);
  assert.deepEqual(await page.evaluate(() => window.history.state), history);
  await review(page);
  await format(page, /^Private copy/);
  assert.equal(raw(page.url()).artifactFormat, "summary");
  assert.deepEqual(raw(page.url()).answers, payload.answers);
  await click(page, "Done");
  await button(page, "Turn off URL Mode").waitFor();
  assert.equal(await page.getByRole("textbox").count(), 0);
  assert.equal(await page.getByRole("alert").filter({ hasText: "Copy failed" }).count(), 0);
  await review(page);
  await format(page, /^Full intro/);
  await click(page, /Sections/);
  await page.getByRole("checkbox", { name: "How I see it" }).check();
  assert.equal(Object.keys(raw(page.url()).answers).length, 5);
  await click(page, /Review individual answers/);
  const edit = page.locator("#edit-T_M_01");
  await edit.click();
  const radio = page.locator("article").filter({ has: edit }).getByRole("radio", { name: "Private" });
  await radio.click();
  assert.ok(await radio.isChecked());
  assert.equal(await radio.locator("svg:visible").count(), 2, "Private has a lock and a visible check");
  assert.doesNotMatch(JSON.stringify(raw(page.url())), /marker01|note01/);
  assert.match(await page.getByRole("status", { name: "Sharing summary" }).innerText(), /4 included.*2 private.*1 omitted/s);
  assert.ok(await radio.evaluate(el => el === document.activeElement));
  await edit.click();
  assert.ok(await edit.evaluate(el => el === document.activeElement));
  await send(page);
  await page.evaluate(() => window.denyCopy = false);
  await click(page, "Copy link");
  assert.deepEqual(raw(await page.evaluate(() => window.copied)), raw(page.url()));
  assert.doesNotMatch(await page.locator("[data-print-root]").innerText(), /marker01|note01/);
  await click(page, "Close");
  await click(page, "Turn off URL Mode");
  assert.equal(page.url(), memory);
  assert.deepEqual(await page.evaluate(() => window.history.state), history);
  assert.doesNotMatch(await page.evaluate(() => JSON.stringify([history.state,localStorage,sessionStorage])), /marker|note0/);

  const reader = await open(t, url.replace("/talk#", "/work#"));
  await reader.locator("[data-shared-intro]").waitFor();
  assert.equal(reader.url(), url);
  await click(reader, "Edit a copy");
  await click(reader, "Preview intro");
  await review(reader);
  await format(reader, /^Full intro/);
  const restored = await save(reader);
  assert.deepEqual(restored.answers, payload.answers);
  assert.deepEqual(restored.answerNotes, payload.answerNotes);
  assert.equal(restored.storageMode, "memory");
  assert.equal(new URL(reader.url()).hash, "");
});

test("mobile send actions, QR, long links, rapid reload and local-only warning", async t => {
  const page = await open(t, "/manual/talk", 390);
  await upload(page, draft());
  await page.getByText("Draft restored in Memory Mode.").waitFor();
  await click(page, "Preview");
  const columns = new Map();
  const prose = page.locator("[data-print-root] section p").first();
  for (const width of [320,390,639,640,943,944,1024,1440]) {
    await page.setViewportSize({ width, height: 844 });
    columns.set(width, await prose.boundingBox());
  }
  assert.ok(Math.abs(columns.get(944).width - columns.get(943).width) < 4);
  await page.setViewportSize({ width: 390, height: 844 });
  await review(page);
  await click(page, "Done");
  await button(page, "Save full-length image").first().waitFor();
  for (const [width, preview] of columns) {
    await page.setViewportSize({ width, height: 844 });
    await fits(page);
    const body = await prose.boundingBox();
    const print = await button(page, "Print").boundingBox();
    assert.ok(print.y + print.height <= body.y, "Delivery actions precede the document");
    assert.ok(Math.abs(body.x - preview.x) < 1 && Math.abs(body.width - preview.width) < 1);
    for (const name of ["Print", "Save poster", "URL Mode"]) {
      assert.ok(await button(page, name).isVisible(), name);
    }
    for (const name of ["Share", "Save full-length image", "Download PDF", "Print"]) {
      assert.equal(await button(page, name).count(), 1, name);
    }
    if (width === 390) assert.equal((await button(page, "Save full-length image").boundingBox()).y, print.y);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => document.documentElement.style.setProperty("--safe-area-bottom", "34px"));
  await page.evaluate(() => HTMLCanvasElement.prototype.toDataURL = () => "data:,");
  await click(page, "Save full-length image");
  await page.getByText(/Couldn’t save the image/).waitFor();
  assert.ok(await button(page, "Print").isEnabled());
  await click(page, "Share");
  await click(page, "Copy link");
  const link = await page.evaluate(() => window.copied);
  assert.deepEqual(Object.values(raw(link).answers), ["marker01","marker02","marker03","marker07","marker12"]);
  assert.equal(new URL(page.url()).hash, "");
  await click(page, "Show QR code");
  const qr = page.getByRole("img", { name: "Intro QR code" });
  await qr.screenshot({ path: "coverage/sharing/" + engine + "-qr.png" });
  await writeFile("coverage/sharing/" + engine + "-qr.txt", link);
  await click(page, "Show QR code");
  assert.equal(await qr.count(), 0);
  await click(page, "Close");
  await click(page, "URL Mode");
  await click(page, "Turn on URL Mode");
  await review(page);
  await format(page, /^Summary intro/);
  const address = page.url();
  assert.deepEqual(Object.values(raw(address).answers), ["marker01","marker02","marker03"]);
  page.once("dialog", d => d.accept());
  await page.reload();
  await page.locator("[data-shared-intro]").waitFor();
  assert.equal(page.url(), address);
  assert.doesNotMatch(await page.locator("main").innerText(), /marker(?:04|05|07|12)/);
  await click(page, "Edit a copy");
  await input(page).fill(randomBytes(2400).toString("hex"));
  await click(page, "Preview");
  await review(page);
  await send(page);
  await page.getByText(/too long for a QR code/).waitFor();
  assert.ok(await button(page,"Show QR code").isDisabled());
  await fits(page);
});

test("invalid routes return to Home", async t => {
  const page = await open(t, "/missing");
  await page.waitForURL(baseURL);
  await page.getByRole("heading", { name: "Who’s your intro for?" }).waitFor();
  await page.getByRole("button", { name: /^Someone close/ }).waitFor();
});

test("invalid links, hash navigation and unsaved work guards", async t => {
  const page = await open(t, "/manual/talk?from=test#s=bad");
  await click(page, "Dismiss");
  const start = baseURL + "manual/talk?from=test";
  assert.equal(page.url(), start);
  await page.evaluate(hash => location.hash = hash, "s=" + encodeState(draft()));
  await page.locator("[data-shared-intro]").waitFor();
  await page.goBack();
  await input(page).waitFor();
  await page.goForward();
  await page.locator("[data-shared-intro]").waitFor();
  await click(page, "Edit a copy");
  await input(page).fill("unsaved");
  for (const label of ["Privacy", "How it works", "Parichay home", "Exit intro"]) {
    const dialog = page.waitForEvent("dialog");
    const action = page.getByLabel(label, { exact: true }).or(page.getByText(label, { exact: true })).first().click();
    const prompt = await dialog;
    await prompt.dismiss();
    await action;
    assert.match(prompt.message(), /Leave this intro/);
    assert.equal(await input(page).inputValue(), "unsaved");
  }
  page.once("dialog", d => d.accept());
  await click(page, "Exit intro");
  await page.waitForURL(baseURL);
});

test("replacement can be cancelled, then a shorter same-mode draft starts at step one", async t => {
  const page = await open(t, "/manual/talk");
  await input(page).fill("keep me");
  const short = createDefaultManualState("talk", "memory", {
    recipient: "two people", misunderstanding: "", depth: "note",
  });
  short.answers.T_M_01 = "short intro";
  short.visibilityByQuestion.T_M_01 = "private";
  page.once("dialog", d => d.dismiss());
  await upload(page, short);
  assert.equal(await input(page).inputValue(), "keep me");
  await click(page, "Continue");
  page.once("dialog", d => d.accept());
  await upload(page, short);
  await page.getByText("Draft restored in Memory Mode.").waitFor();
  assert.equal(await input(page).inputValue(), "short intro");
  assert.doesNotMatch(await page.evaluate(() => JSON.stringify(history.state)), /short intro/);
});

test("cancelled touch swipe stays in the builder, completed swipe exits", async t => {
  const page = await open(t, "/manual/talk", 390, "no-preference");
  const builder = page.locator("[data-manual-builder]");
  if (engine === "chromium") {
    await page.setViewportSize({ width: 390, height: 420 });
    await builder.waitFor();
    await page.evaluate(() => document.fonts.ready);
    const session = await page.context().newCDPSession(page);
    const touch = (type, x, y) => session.send("Input.dispatchTouchEvent", {
      type, touchPoints: x ? [{ x, y }] : [],
    });
    const prompt = await page.locator("h1.type-question-builder").boundingBox();
    const y = Math.round(prompt.y + prompt.height / 2);
    assert.ok(await page.evaluate(y => document.elementFromPoint(40, y).matches("h1"), y));
    await touch("touchStart", 40, y);
    await touch("touchMove", 160, y);
    await touch("touchCancel");
    await input(page).waitFor();
    await touch("touchStart", 40, 300);
    await touch("touchMove", 40, 200);
    await touch("touchMove", 40, 100);
    await touch("touchEnd");
    await page.waitForFunction(() => scrollY > 0);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await touch("touchStart", 40, y);
    await touch("touchMove", 210, y);
    await touch("touchEnd");
    await page.waitForURL(baseURL);
    return;
  }
  const swipe = cancel => builder.evaluate((el, cancel) => {
    const fire = (type, clientX) => el.dispatchEvent(new PointerEvent(type, {
      bubbles: true, pointerType: "touch", pointerId: 5, clientX, clientY: 120,
    }));
    fire("pointerdown", 40);
    if (cancel) fire("pointercancel", 130);
    fire("pointerup", 180);
  }, cancel);
  await swipe(true);
  await input(page).waitFor();
  await swipe(false);
  await page.waitForURL(baseURL);
});

test("landing samples support keyboard selection and narrow screens", async t => {
  const page = await open(t, "/", 320);
  await page.getByRole("heading", { name: "Who’s your intro for?" }).waitFor();
  const trigger = button(page, "Read the sample");
  await trigger.press("Enter");
  const scenarios = page.getByRole("combobox", { name: "Sample for" });
  await scenarios.waitFor();
  const views = page.getByRole("group", { name: "Sample visibility view" }).getByRole("button");
  assert.equal(await scenarios.getByRole("option").count(), 4);
  await scenarios.focus();
  for (const scenario of ["work", "me", "talk", "us"]) {
    await scenarios.selectOption(scenario);
    assert.equal(await scenarios.inputValue(), scenario);
    const included = await page.locator("main").innerText();
    await views.last().tap();
    assert.notEqual(await page.locator("main").innerText(), included);
    assert.ok(await page.locator(".manual-preview-shell").getByText("Private answer").count() > 0);
    await fits(page);
    await views.first().tap();
    assert.equal(await page.locator(".manual-preview-shell").getByText("Private answer").count(), 0);
  }
  await click(page, "Back to setup");
  assert.equal(await scenarios.count(), 0);
  assert.ok(await trigger.evaluate(el => el === document.activeElement && el.getBoundingClientRect().top >= 0));
  await button(page, /^Hard conversation/).press("Enter");
  await page.locator("[data-manual-builder]").waitFor();
  await button(page, "Exit intro").press("Enter");
  await page.getByRole("heading", { name: "Who’s your intro for?" }).waitFor();
  assert.equal(await page.locator(".manual-preview-shell").count(), 0);
  await fits(page);
});

test("completion exposes PDF and poster before review", async t => {
  const page = await open(t, "/manual/talk", 390);
  await input(page).fill("One answer");
  await click(page, "Preview");
  await button(page, "Change what’s included").waitFor();
  for (const name of ["Download PDF", "Save poster", "Share"]) {
    assert.ok(await button(page, name).isVisible(), name);
  }
});

test("each question set downloads a PDF and poster from its finished document", async t => {
  for (const [mode, state] of Object.entries(SAMPLE_STATES_BY_MODE)) {
    const page = await open(t, "/manual/" + mode, mode === "me" ? 390 : 1280);
    await upload(page, state);
    await page.getByText("Draft restored in Memory Mode.").waitFor();
    await click(page, /^Preview/);
    await button(page, "Download PDF").waitFor();
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: "coverage/sharing/" + mode + "-ready.png" });
    const [pdf] = await Promise.all([page.waitForEvent("download"), click(page, "Download PDF")]);
    assert.equal((await readFile(await pdf.path())).toString("ascii", 0, 4), "%PDF");
    await click(page, "Save poster");
    const [png] = await Promise.all([page.waitForEvent("download"), click(page, "Download poster")]);
    const bytes = await readFile(await png.path());
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [1080, 1350]);
    await click(page, "Close");
  }
});

test("sharing offers clean text, file handoff and failure recovery", async t => {
  const page = await open(t, "/manual/talk", 390);
  await upload(page, draft());
  await page.getByText("Draft restored in Memory Mode.").waitFor();
  await click(page, "Preview");
  await page.evaluate(() => {
    Object.defineProperty(navigator, "canShare", { value: data => !!data.files?.length });
    Object.defineProperty(navigator, "share", { value: async ({ files }) => {
      window.shared = files.map(file => file.type);
      throw new DOMException("Denied", "NotAllowedError");
    } });
  });
  await click(page, "Share");
  await click(page, "Copy text");
  const text = await page.evaluate(() => window.copied);
  assert.match(text, /note01/);
  assert.doesNotMatch(text, /note04|note05|#s=/);
  await click(page, "PDF document");
  await click(page, "Share PDF");
  await page.getByRole("alert").filter({ hasText: /Couldn’t share/ }).waitFor();
  assert.deepEqual(await page.evaluate(() => window.shared), ["application/pdf"]);
  await click(page, "Other options");
  await click(page, "Poster image");
  await click(page, "Share poster");
  assert.ok(await page.evaluate(() => window.shared.length && window.shared.every(type => type === "image/png")));
});
