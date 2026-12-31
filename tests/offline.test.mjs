import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { after, before, test } from "node:test";
import { chromium } from "playwright";
import { preview } from "vite";

let browser, server, origin;
let update = false;

before(async () => {
  const worker = await readFile("dist/sw.js", "utf8");
  server = await preview({
    preview: { host: "127.0.0.1", port: 0 },
    plugins: [{
      name: "simulate-new-worker",
      configurePreviewServer(server) {
        server.middlewares.use((request, response, next) => {
          if (!update || request.url !== "/sw.js") return next();
          // A different script triggers the real browser update lifecycle without changing dist.
          response.setHeader("Content-Type", "text/javascript");
          response.end(worker + "\n// next release");
        });
      },
    }],
  });
  origin = server.resolvedUrls.local[0];
  browser = await chromium.launch();
});

after(async () => {
  await browser?.close();
  await server?.close();
});

const button = (page, name) => page.getByRole("button", { name, exact: true });

test("mobile theme, early install event and fallback work with blocked storage", async (t) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 720 }, hasTouch: true, reducedMotion: "reduce",
    colorScheme: "light", serviceWorkers: "block",
  });
  t.after(() => page.close());
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { get() { throw new DOMException("Blocked"); } });
  });
  await page.goto(origin + "privacy");
  const openMenu = button(page, "Open menu");
  await openMenu.waitFor();
  const prevented = await page.evaluate(() => {
    window.promptCount = 0;
    const event = new Event("beforeinstallprompt", { cancelable: true });
    event.prompt = async () => { window.promptCount++; };
    event.userChoice = Promise.resolve({ outcome: "dismissed" });
    return !window.dispatchEvent(event);
  });
  assert.equal(prevented, true);
  const color = () => page.locator('meta[name="theme-color"]').getAttribute("content");
  const light = await color();
  await button(page, "Switch to dark mode").tap();
  await page.locator("html.dark").waitFor({ state: "attached" });
  assert.notEqual(await color(), light);
  await button(page, "Switch to light mode").tap();
  assert.equal(await color(), light);
  await openMenu.tap();
  await button(page, "Install Parichay").tap();
  const sheet = page.getByRole("dialog", { name: "Install Parichay" });
  await sheet.waitFor();
  assert.equal(await sheet.locator("img").count(), 0);
  await button(page, "Install app").tap();
  assert.equal(await page.evaluate(() => window.promptCount), 1);
  await openMenu.tap();
  await button(page, "Install Parichay").tap();
  await page.getByText("Use your browser menu").waitFor();
  await page.evaluate(() => window.dispatchEvent(new Event("appinstalled")));
  await page.getByText("Already on your home screen").waitFor();
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.documentElement.hasAttribute("data-sheet-open"));
  await openMenu.tap();
  await page.getByRole("dialog", { name: "Menu" }).waitFor();
  assert.equal(await button(page, "Install Parichay").count(), 0);
});

test("offline poster, quiet restart and draft preservation across tabs", async (t) => {
  const context = await browser.newContext({ reducedMotion: "reduce", colorScheme: "light" });
  t.after(() => context.close());
  const errors = [];
  context.on("page", (page) => {
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error" && /Content Security Policy/i.test(message.text())) errors.push(message.text());
    });
  });
  await context.addInitScript(() => {
    if (location.protocol !== "http:") return;
    const sw = navigator.serviceWorker;
    const register = sw.register.bind(sw);
    window.registrations = [];
    sw.register = (...args) => {
      window.registrations.push([document.readyState, document.documentElement.dataset.appVisualReady]);
      return register(...args);
    };
  });
  const home = await context.newPage();
  const response = await home.goto(origin);
  assert.match(response.headers()["content-security-policy"], /connect-src 'self'/);
  await home.evaluate(async () => { await navigator.serviceWorker.ready; });
  assert.deepEqual(await home.evaluate(() => window.registrations), [["complete", "true"]]);
  assert.equal(await home.getByText("Update available.", { exact: true }).count(), 0);
  await home.reload();
  await home.waitForFunction(() => navigator.serviceWorker.controller && window.registrations.length);
  assert.deepEqual(await home.evaluate(() => window.registrations), [["complete", "true"]]);
  await context.setOffline(true);
  const draft = await context.newPage();
  const result = await draft.goto(origin + "manual/talk");
  assert.equal(result.fromServiceWorker(), true);
  assert.equal(result.headers()["referrer-policy"], "no-referrer");
  const answer = draft.locator("[aria-labelledby^=question-]:is(input,textarea)");
  await draft.getByRole("status").filter({ hasText: /offline/i }).waitFor();
  const marker = "Łukasz and Šárka";
  await answer.fill(marker);
  const draftStart = await draft.evaluate(() => performance.timeOrigin);
  const faces = await draft.evaluate(async (sample) => {
    const fonts = ['16px "Source Serif 4"', 'italic 16px "Source Serif 4"', '16px Geist', 'italic 16px Geist', 'italic 16px "Geist Mono"', '16px "Geist Mono"'];
    return Promise.all(fonts.map(async (font) => (await document.fonts.load(font, sample))[0]?.status));
  }, marker);
  assert.deepEqual(faces, Array(6).fill("loaded"));
  await button(draft, "Preview intro").click();
  await button(draft, "Save poster").click();
  const download = draft.waitForEvent("download");
  await button(draft, "Download poster").first().click();
  const png = await readFile(await (await download).path());
  assert.equal(png.toString("ascii", 1, 4), "PNG");
  await button(draft, "Close").click();
  await button(draft, "Back to answers").click();
  await answer.waitFor();
  await context.setOffline(false);
  const other = await context.newPage();
  await other.goto(origin);
  await other.waitForFunction(() => navigator.serviceWorker.controller && window.registrations.length);
  const otherStart = await other.evaluate(() => performance.timeOrigin);
  update = true;
  await home.evaluate(async () => { await (await navigator.serviceWorker.ready).update(); });
  await other.waitForFunction(async () => (await navigator.serviceWorker.ready).waiting?.state === "installed");
  await button(other, "Open menu").waitFor({ timeout: 5000 });
  assert.equal(await other.getByText("Update available.", { exact: true }).count(), 0);
  assert.equal(await button(other, "Restart to update").count(), 0);
  assert.equal(await draft.getByText("Update available.", { exact: true }).count(), 0);
  assert.equal(await button(draft, "Restart to update").count(), 0);
  // A waiting update stays out of the page even after reopening.
  await home.reload();
  await button(home, "Open menu").click({ timeout: 5000 });
  assert.equal(await home.getByText("Update available.", { exact: true }).count(), 0);
  await Promise.all([home.waitForEvent("load"), button(home, "Restart to update").click()]);
  await home.locator("#onboarding").waitFor();
  await home.waitForFunction(() => window.registrations.length);
  assert.equal(await home.evaluate(async () => (await navigator.serviceWorker.ready).waiting), null);
  assert.equal(await button(home, "Restart to update").count(), 0);
  await button(other, "Open menu").waitFor({ state: "hidden", timeout: 3000 });
  assert.equal(await other.evaluate(() => performance.timeOrigin), otherStart);
  assert.equal(await draft.evaluate(() => performance.timeOrigin), draftStart);
  assert.equal(await answer.inputValue(), marker);
  assert.deepEqual(errors, []);
});
