import assert from "node:assert/strict";
import { before, after, test } from "node:test";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import { chromium, firefox, webkit } from "playwright";
import { preview } from "vite";
import LZString from "lz-string";
import { createDefaultManualState, serializeManualStateBackup } from "../src/lib/manualWorkspace.ts";
import { encodeState } from "../src/lib/stateCompression.ts";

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
  assert.match(url, /#s=.+/);
  return JSON.parse(LZString.decompressFromEncodedURIComponent(new URL(url).hash.slice(3)));
}
const button = (page, name) => page.getByRole("button", { name, exact: typeof name === "string" });
const click = (page, name) => button(page, name).last().click();
const format = (page, name) => page.getByRole("radio", { name }).click();
const review = page => click(page, "Review sharing");
const send = page => click(page, "Continue to Send / Export");
const input = page => page.getByPlaceholder("Type your answer...");
const upload = (page, state) => page.locator("input[type=file]").setInputFiles({
  name: "test.json", mimeType: "application/json", buffer: Buffer.from(serializeManualStateBackup(state)),
});
async function save(page) {
  const download = page.waitForEvent("download");
  await click(page, "Save private file");
  return JSON.parse(await readFile(await (await download).path(), "utf8")).state;
}
async function fits(page) {
  const [full, viewport] = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
  assert.ok(full <= viewport, "Page width " + full + " exceeds " + viewport);
}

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
  await click(page, "Perspective");
  await format(page, /^Summary intro/);
  await click(page, "Back to answers");
  const local = await save(page);
  assert.deepEqual(local.excludedSections, ["perspective"]);
  assert.deepEqual(local.answers, draft().answers);
  await click(page, "Preview intro");
  await review(page);
  await send(page);
  const url = await page.getByLabel("Included link").inputValue();
  const payload = raw(url);
  assert.deepEqual(Object.values(payload.answers), ["marker01", "marker03", "marker07"]);
  assert.deepEqual(Object.values(payload.answerNotes), ["note01", "note03", "note07"]);
  assert.doesNotMatch(JSON.stringify(payload), /(?:marker|note)(?:02|04|05|12)/);
  await click(page, "Copy share link");
  assert.equal(await page.evaluate(() => window.copied), url);
  await click(page, "Copy message + link");
  assert.ok((await page.evaluate(() => window.copied)).endsWith("\n" + url));
  assert.equal(page.url(), memory);
  await page.evaluate(() => window.denyCopy = true);
  await click(page, "Copy share link");
  await page.getByText(/Copy failed. Select/).waitFor();
  assert.equal(page.url(), memory);
  await click(page, "Turn on URL Mode");
  assert.deepEqual(raw(page.url()), payload);
  assert.deepEqual(await page.evaluate(() => window.history.state), history);
  await review(page);
  await format(page, /^Private copy/);
  assert.equal(raw(page.url()).artifactFormat, "summary");
  assert.deepEqual(raw(page.url()).answers, payload.answers);
  await format(page, /^Full intro/);
  await click(page, "Perspective");
  assert.equal(Object.keys(raw(page.url()).answers).length, 5);
  await click(page, /Review individual answers/);
  const edit = page.locator("#edit-T_M_01");
  await edit.click();
  const radio = page.locator("article").filter({ has: edit }).getByRole("radio", { name: "Private" });
  await radio.click();
  assert.doesNotMatch(JSON.stringify(raw(page.url())), /marker01|note01/);
  assert.ok(await radio.evaluate(el => el === document.activeElement));
  await edit.click();
  assert.ok(await edit.evaluate(el => el === document.activeElement));
  await send(page);
  await click(page, "Turn off URL Mode");
  assert.equal(page.url(), memory);
  assert.deepEqual(await page.evaluate(() => window.history.state), history);
  assert.doesNotMatch(await page.evaluate(() => JSON.stringify([history.state,localStorage,sessionStorage])), /marker|note0/);

  const reader = await open(t, url.replace("/talk#", "/work#"));
  await reader.locator("[data-shared-intro]").waitFor();
  assert.equal(reader.url(), url);
  await click(reader, "Edit this intro");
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
  await review(page);
  await send(page);
  const link = await page.getByLabel("Included link").inputValue();
  for (const width of [320,390,639,640]) {
    await page.setViewportSize({ width, height: 844 });
    await fits(page);
    for (const name of ["Print included PDF", "Show QR code", "Copy message + link", "Turn on URL Mode"]) {
      assert.ok(await button(page, name).isVisible(), name);
    }
    const sticky = button(page, "Copy link");
    assert.equal(await sticky.isVisible(), width < 640);
    if (width < 640) assert.deepEqual(await sticky.evaluate(el => {
      const style = getComputedStyle(el.parentElement);
      return [style.position, style.bottom];
    }), ["sticky","0px"]);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await click(page, "Copy link");
  assert.equal(await page.evaluate(() => window.copied), link);
  assert.equal(new URL(page.url()).hash, "");
  await click(page, "Show QR code");
  const qr = page.getByRole("dialog", { name: "Intro QR code" }).locator("svg").first();
  await qr.screenshot({ path: "coverage/sharing/" + engine + "-qr.png" });
  await writeFile("coverage/sharing/" + engine + "-qr.txt", link);
  await page.keyboard.press("Escape");
  await click(page, "Turn on URL Mode");
  await click(page, "Back to Review");
  await format(page, /^Summary intro/);
  const address = page.url();
  assert.deepEqual(Object.values(raw(address).answers), ["marker01","marker02","marker03"]);
  page.once("dialog", d => d.accept());
  await page.reload();
  await page.locator("[data-shared-intro]").waitFor();
  assert.equal(page.url(), address);
  assert.doesNotMatch(await page.locator("main").innerText(), /marker(?:04|05|07|12)/);
  await click(page, "Edit this intro");
  await input(page).fill(randomBytes(2400).toString("hex"));
  await click(page, "Preview");
  await review(page);
  await send(page);
  await page.getByText(/too long for a QR code/).waitFor();
  assert.ok(await button(page,"Show QR code").isDisabled());
  await fits(page);
});

test("invalid routes, hash navigation and unsaved work guards", async t => {
  const page = await open(t, "/missing");
  await page.waitForURL(baseURL);
  await page.goto("/manual/talk?from=test#s=bad");
  await click(page, "Dismiss");
  const start = baseURL + "manual/talk?from=test";
  assert.equal(page.url(), start);
  await page.evaluate(hash => location.hash = hash, "s=" + encodeState(draft()));
  await page.locator("[data-shared-intro]").waitFor();
  await page.goBack();
  await input(page).waitFor();
  await page.goForward();
  await page.locator("[data-shared-intro]").waitFor();
  await click(page, "Edit this intro");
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
  await page.getByRole("heading", { name: "Your story always ready." }).waitFor();
  await page.keyboard.press("End");
  const scenarios = page.getByRole("group", { name: "Sample scenario" }).getByRole("button");
  await scenarios.first().waitFor();
  const views = page.getByRole("group", { name: "Sample visibility view" }).getByRole("button");
  assert.equal(await scenarios.count(), 4);
  for (const scenario of await scenarios.all()) {
    await scenario.focus();
    await page.keyboard.press("Enter");
    assert.equal(await scenario.getAttribute("aria-pressed"), "true");
    const included = await page.locator("main").innerText();
    await views.last().tap();
    assert.notEqual(await page.locator("main").innerText(), included);
    await fits(page);
    await views.first().tap();
  }
  await click(page, /^Start a .* intro$/);
  await page.locator("[data-manual-builder]").waitFor();
  await fits(page);
});
