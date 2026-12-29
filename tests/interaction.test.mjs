import assert from "node:assert/strict";
import { before, after, test } from "node:test";
import { chromium, firefox, webkit } from "playwright";
import { preview } from "vite";

let browser, server;
before(async () => {
  server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
  browser = await ({ chromium, firefox, webkit })[process.env.PLAYWRIGHT_BROWSER || "chromium"].launch();
});
after(async () => {
  await browser?.close();
  await server?.close();
});

async function open(t, options = {}) {
  const page = await browser.newPage({
    baseURL: server.resolvedUrls.local[0], viewport: { width: 390, height: 700 },
    hasTouch: true, reducedMotion: "reduce", colorScheme: "light", ...options,
  });
  page.setDefaultTimeout(20000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
  });
  return page;
}

const button = (page, name) => page.getByRole("button", { name, exact: true });
const widths = [320, 360, 390, 430, 639, 640, 768, 1024, 1280, 1440];

async function fit(page, stage) {
  for (const width of widths) {
    await page.setViewportSize({ width, height: 640 });
    const overflow = await page.evaluate(async () => {
      await document.fonts.ready;
      return document.documentElement.scrollWidth - innerWidth;
    });
    assert.ok(overflow <= 0, stage + " at " + width + "px overflows by " + overflow + "px");
  }
}

test("setup through Send fits narrow and wide layouts, including a bottom inset", async t => {
  const page = await open(t);
  await page.goto("/");
  await button(page, "Create your intro").waitFor();
  await fit(page, "Setup");
  await page.getByRole("button", { name: /^Hard conversation/ }).click();
  await button(page, "Continue").click();
  await button(page, "Continue").click();
  await button(page, "Start the questions").click();
  const field = page.getByPlaceholder("Type your answer...");
  await field.fill("A longer answer. " + "ÉtéŁ".repeat(130));
  await fit(page, "Builder");
  await button(page, "Preview intro").click();
  await button(page, "Review sharing").last().waitFor();
  await fit(page, "Preview");
  await button(page, "Review sharing").last().click();
  await fit(page, "Review");
  await button(page, "Continue to Send / Export").click();
  await page.getByLabel("Included link").waitFor();
  assert.equal(await page.evaluate(() => window.scrollY), 0, "Send should open at the top");
  await fit(page, "Send");
  await page.setViewportSize({ width: 320, height: 420 });
  await page.evaluate(() => document.documentElement.style.setProperty("--safe-area-bottom", "34px"));
  const copy = button(page, "Copy link");
  await copy.scrollIntoViewIfNeeded();
  assert.equal(await copy.evaluate(el => getComputedStyle(el.parentElement).paddingBottom), "46px");
  const back = button(page, "Back to Review");
  await back.scrollIntoViewIfNeeded();
  await back.tap();
  await button(page, "Continue to Send / Export").waitFor();
});

test("keyboard focus stays in dialogs and returns to the menu trigger after installation help", async t => {
  const page = await open(t);
  await page.goto("/privacy");
  const trigger = button(page, "Open menu");
  await trigger.waitFor();
  await page.getByRole("link", { name: "Skip to content" }).press("Enter");
  assert.equal(await page.evaluate(() => document.activeElement.id), "main-content");
  await trigger.press("Enter");
  const menu = page.getByRole("dialog", { name: "Menu" });
  await menu.waitFor();
  await button(menu, "Close").press("Shift+Tab");
  const install = button(menu, "Install Parichay");
  assert.ok(await install.evaluate(el => document.activeElement === el));
  await page.keyboard.press("Enter");
  const help = page.getByRole("dialog", { name: "Install Parichay" });
  await help.waitFor();
  await menu.waitFor({ state: "hidden" });
  assert.ok(await help.evaluate(el => el.contains(document.activeElement)));
  assert.ok(await page.locator("html").evaluate(el => el.hasAttribute("data-sheet-open")));
  await page.keyboard.press("Escape");
  await help.waitFor({ state: "hidden" });
  await page.waitForFunction(() => !document.documentElement.hasAttribute("data-sheet-open"));
  await page.locator('button[aria-label="Open menu"]:focus').waitFor();
});

test("standalone mode omits the installation action", async t => {
  const page = await open(t);
  await page.addInitScript(() => Object.defineProperty(navigator, "standalone", { value: true }));
  await page.goto("/privacy");
  await button(page, "Open menu").tap();
  await page.getByRole("dialog", { name: "Menu" }).waitFor();
  assert.equal(await button(page, "Install Parichay").count(), 0);
});

test("navigation after interrupted speculative builder loading", async t => {
  const page = await open(t, { serviceWorkers: "block" });
  const chunk = /\/assets\/ManualBuilder-[^/]+\.js$/;
  await page.route(chunk, route => route.abort(), { times: 1 });
  await page.goto("/");
  const failed = page.waitForEvent("requestfailed", request => chunk.test(request.url()));
  await button(page, "Create your intro").focus();
  await failed;
  await page.getByRole("button", { name: /^Hard conversation/ }).click();
  await button(page, "Continue").click();
  await button(page, "Continue").click();
  await button(page, "Start the questions").click();
  await page.locator("[data-manual-builder]").waitFor();
});
