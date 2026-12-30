import assert from "node:assert/strict";
import { before, after, test } from "node:test";
import { chromium, firefox, webkit } from "playwright";
import { preview } from "vite";
import { encodeState } from "../src/lib/stateCompression.ts";
import { SAMPLE_PERSONAL_STATE } from "../src/lib/sampleState.ts";

let browser, server;
before(async () => {
  server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
  browser = await ({ chromium, firefox, webkit })[process.env.PLAYWRIGHT_BROWSER || "chromium"].launch();
});
after(async () => {
  await browser?.close();
  await server?.close();
});

async function session(t) {
  const context = await browser.newContext({
    baseURL: server.resolvedUrls.local[0], colorScheme: "dark", serviceWorkers: "block", hasTouch: true,
  });
  t.after(() => context.close());
  context.setDefaultTimeout(10000);
  return context.newPage();
}

test("Parichay returns to the opening page from setup, sample and other routes", async t => {
  const page = await session(t);
  const home = page.getByRole("link", { name: "Parichay home" });
  const audience = page.getByRole("button", { name: /^Work/ });
  async function goHome() {
    await home.click();
    await page.waitForURL(server.resolvedUrls.local[0]);
    await audience.waitFor({ timeout: 3000 });
    assert.equal(await page.evaluate(() => scrollY), 0);
  }
  await page.goto("/");
  await audience.click();
  await page.getByRole("button", { name: "Continue" }).waitFor();
  await goHome();
  await page.getByRole("button", { name: "Read the sample" }).click();
  await page.locator("#sample-intro article").waitFor();
  await goHome();
  await page.setViewportSize({ width: 390, height: 640 });
  await audience.click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Start the questions" }).waitFor();
  await goHome();
  for (const path of ["/privacy", "/how-it-works", "/manual/work", "/manual/me#s=" + encodeState(SAMPLE_PERSONAL_STATE)]) {
    await page.goto(path);
    await page.locator("main h1").first().waitFor();
    await goHome();
  }
  await page.goto("/manual/talk");
  const answer = page.getByRole("textbox").first();
  await answer.fill("Keep this draft");
  const prompt = page.waitForEvent("dialog");
  const leave = home.press("Enter");
  await (await prompt).dismiss();
  await leave;
  assert.equal(await answer.inputValue(), "Keep this draft");
  page.once("dialog", dialog => dialog.accept());
  await goHome();
});

test("the header stays in place while a cold builder loads and while typing", async t => {
  const page = await session(t);
  let release;
  const delay = new Promise(resolve => { release = resolve; });
  await page.route(/ManualBuilder-.*\.js$/, async route => {
    await delay;
    await route.continue();
  });
  await page.goto("/manual/talk", { waitUntil: "domcontentloaded" });
  const header = page.locator(".site-header");
  const before = await header.boundingBox();
  const earlyFooter = await page.locator("footer").isVisible();
  release();
  const answer = page.locator("[aria-labelledby^=question-]:is(input,textarea)");
  await answer.waitFor();
  await page.evaluate(() => document.fonts.ready);
  assert.equal((await header.boundingBox()).y, before.y);
  assert.equal(earlyFooter, false);
  const forward = page.getByRole("button", { name: "Continue", exact: true });
  const top = (await forward.boundingBox()).y;
  await answer.fill("An unhurried conversation");
  assert.equal((await forward.boundingBox()).y, top);
});

test("closing a note returns focus and typing keeps the mobile actions in place", async t => {
  const page = await session(t);
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto("/manual/talk");
  const forward = page.getByRole("button", { name: "Continue", exact: true });
  await forward.waitFor();
  await page.evaluate(() => document.fonts.ready);
  const top = () => forward.evaluate(el => el.getBoundingClientRect().top + scrollY);
  const before = await top();
  await page.getByRole("textbox").first().fill("Some time alone");
  assert.equal(await top(), before);
  const add = page.getByRole("button", { name: "Add a note" });
  await add.press("Enter");
  await page.getByRole("button", { name: "Collapse" }).press("Enter");
  assert.ok(await add.evaluate(el => el === document.activeElement));
});

test("enlarged Work keeps a usable question and reachable controls", async t => {
  const page = await session(t);
  await page.goto("/manual/work");
  const question = page.locator("h1.type-question-builder");
  await question.waitFor();
  for (const width of [960, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
    const box = await question.boundingBox();
    assert.ok(box.width >= width * .7 && box.height < 300, JSON.stringify(box));
    assert.ok(await page.locator("main button:visible, main label:visible").evaluateAll(nodes =>
      nodes.every(el => el.getBoundingClientRect().right <= innerWidth && el.scrollWidth <= el.clientWidth + 1)));
  }
});

test("sample prose keeps its measure as headings move into the margin", async t => {
  const page = await session(t);
  await page.goto("/");
  await page.getByRole("button", { name: "Read the sample" }).click();
  const prose = page.locator("#sample-intro .type-artifact-prose").first();
  await prose.waitFor();
  for (const size of [100, 125, 200]) {
    await page.evaluate(size => { document.documentElement.style.fontSize = size + "%"; }, size);
    let previous = 0;
    for (const width of [943, 944, 959, 960, 1024, 1103, 1104, 1152, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      const box = await prose.boundingBox();
      assert.ok(box.width >= previous - 1, JSON.stringify({ width, size, previous, box }));
      previous = box.width;
    }
  }
});

test("the first paint matches the saved theme even if migration cannot write", async t => {
  const page = await session(t);
  await page.addInitScript(() => {
    localStorage.setItem("ankahe-theme-preference", "light");
    Storage.prototype.setItem = () => { throw new Error("read only"); };
  });
  await page.route("**/assets/*.js", route => route.abort());
  await page.goto("/");
  assert.equal(await page.locator("html").getAttribute("data-theme-resolved"), "light");
  await page.unroute("**/assets/*.js");
  await page.reload();
  await page.getByRole("button", { name: "Switch to dark mode" }).waitFor();
});

test("dark browser chrome and page agree before the app loads", async t => {
  const page = await session(t);
  await page.route("**/assets/*.js", route => route.abort());
  await page.goto("/privacy");
  assert.equal(await page.locator('meta[name="theme-color"]').getAttribute("content"),
    await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--initial-page").trim()));
});

test("one theme button follows the OS until explicitly set, then syncs and persists", async t => {
  const page = await session(t);
  await page.goto("/");
  await page.locator("#onboarding").waitFor();
  const toggle = (p, to) => p.getByRole("button", { name: "Switch to " + to + " mode" });
  assert.equal(await toggle(page, "light").count(), 1);
  await page.evaluate(() => localStorage.setItem("parichay-theme-preference", "system"));
  await page.reload();
  await toggle(page, "light").waitFor();
  await page.emulateMedia({ colorScheme: "light" });
  const other = await page.context().newPage();
  await other.goto("/manual/me");
  await toggle(other, "light").waitFor();
  const control = toggle(page, "dark");
  const box = await control.boundingBox();
  assert.ok(box.height >= 44 && box.width >= 44);
  await control.press("Enter");
  assert.ok(await toggle(page, "light").evaluate(el => el === document.activeElement));
  assert.equal(await page.getByRole("menu").count(), 0);
  await toggle(page, "light").press("Space");
  await toggle(other, "dark").waitFor();
  await page.emulateMedia({ colorScheme: "dark" });
  await page.reload();
  await toggle(page, "dark").waitFor();
  await page.evaluate(() => localStorage.removeItem("parichay-theme-preference"));
  await toggle(other, "light").waitFor();
});

test("one tap changes theme across reading, writing and information pages", async t => {
  const page = await session(t);
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    for (const path of ["/privacy", "/how-it-works", "/manual/me#s=" + encodeState(SAMPLE_PERSONAL_STATE)]) {
      await page.goto(path);
      await page.locator("main h1").first().waitFor();
      await switchTheme();
    }
    await page.getByRole("button", { name: "Edit a copy" }).click();
    await page.locator("h1.type-question-builder").waitFor();
    await switchTheme();
    await page.getByRole("button", { name: /^Preview/ }).click();
    await page.getByRole("button", { name: "Review sharing" }).waitFor();
    await switchTheme();
  }

  async function switchTheme() {
    const root = page.locator("html");
    const target = await root.getAttribute("data-theme-resolved") === "dark" ? "light" : "dark";
    const control = page.getByRole("button", { name: "Switch to " + target + " mode" });
    const box = await control.boundingBox();
    assert.ok(box.width >= 44 && box.height >= 44);
    await control.tap();
    assert.equal(await root.getAttribute("data-theme-resolved"), target);
    assert.equal(await control.count(), 0);
  }
});
