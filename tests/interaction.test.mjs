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

test("desktop offers four direct choices and reserves a reader while the sample loads", async t => {
  const page = await open(t, { viewport: { width: 1440, height: 900 }, serviceWorkers: "block" });
  let release;
  const pending = new Promise(resolve => { release = resolve; });
  await page.route("**/SampleIntroShowcase-*.js", async route => {
    await pending;
    await route.continue();
  });
  await page.goto("/");
  await page.locator("#onboarding").waitFor();
  const choices = page.locator("#onboarding button");
  assert.equal(await choices.count(), 4);
  assert.equal(new Set(await choices.evaluateAll(nodes => nodes.map(n => n.getBoundingClientRect().top))).size, 1);
  const trigger = button(page, "Read the sample");
  const back = button(page, "Back to setup");
  let position;
  try {
    await trigger.press("Enter");
    await back.waitFor();
    assert.ok(await back.evaluate(el => el === document.activeElement));
    assert.ok(await choices.first().isHidden());
    assert.ok((await page.locator("#sample-intro").boundingBox()).height >= 800);
    position = await back.boundingBox();
  } finally {
    release();
  }
  const letter = page.locator("#sample-intro article");
  await letter.waitFor();
  assert.deepEqual(await back.boundingBox(), position);
  assert.ok((await letter.boundingBox()).width >= 700);
  assert.ok((await letter.locator("section p").first().boundingBox()).y < 500);
  await back.click();
  assert.ok(await trigger.evaluate(el => el === document.activeElement));
});

test("setup keeps its primary action legible in forced colors and distinct depth icons", async t => {
  const page = await open(t, { forcedColors: "active" });
  await page.goto("/");
  await page.getByRole("button", { name: /^Work/ }).press("Enter");
  const next = button(page, "Continue");
  await next.focus();
  assert.ok(await next.evaluate(el => getComputedStyle(el).outlineStyle === "solid"));
  const height = (await next.boundingBox()).height;
  await next.click();
  assert.equal((await button(page, "Start the questions").boundingBox()).height, height);
  const icons = page.locator("#onboarding label svg[width='24']");
  assert.equal(new Set(await icons.evaluateAll(nodes => nodes.map(node => node.innerHTML))).size, 3);
});

test("the postbox moves beside the builder only when it fits and respects reduced motion", async t => {
  const page = await open(t);
  await page.goto("/manual/work");
  const scene = page.locator(".postbox");
  await page.locator("h1.type-question-builder").waitFor();
  assert.ok(await scene.isHidden());
  await page.setViewportSize({ width: 1440, height: 900 });
  await scene.scrollIntoViewIfNeeded();
  await page.locator(".postbox.in-view").waitFor();
  assert.equal(await scene.evaluate(el => el.getAnimations().length), 0);
  await page.evaluate(() => scrollTo(0, 0));
  const prompt = await page.locator("h1").boundingBox();
  const art = await scene.boundingBox();
  assert.ok(art.x >= 0 && art.x + art.width <= prompt.x);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.waitForFunction(() => document.querySelector(".postbox").getAnimations().length > 0);
  await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
  assert.ok(await scene.isHidden());
});

for (const count of [5, 36]) {
  test(`Work builder completes ${count} questions at phone width`, async t => {
    const page = await open(t, { viewport: { width: 320, height: 568 } });
    await page.goto("/");
    const setup = page.locator("#onboarding");
    await setup.getByRole("button", { name: /^Work/ }).click();
    await setup.getByRole("radio").first().check();
    await button(page, "Continue").click();
    await setup.getByRole("radio").nth(count === 5 ? 0 : 2).check();
    await button(page, "Start the questions").click();
    const prompt = page.locator("h1.type-question-builder");
    const answer = page.locator("fieldset input, input[type=text], textarea").first();
    await prompt.waitFor();
    assert.ok((await answer.boundingBox()).y < 568);
    const types = new Set();
    for (let n = 1; n <= count; n++) {
      await page.getByText(n + " / " + count, { exact: true }).waitFor();
      assert.ok(await prompt.evaluate(el => el === document.activeElement));
      const type = await answer.evaluate(el => el.type);
      types.add(type);
      if (type === "radio" || type === "checkbox") await answer.check();
      else await answer.fill("Work example " + n);
      await button(page, "Change").waitFor();
      if (n === 1) {
        await button(page, "Change").click();
        for (const name of [/^Share\b/, /^Private\b/, /^Hide\b/]) {
          const option = page.getByRole("radio", { name });
          assert.equal(await option.locator("svg").first().getAttribute("aria-hidden"), "true");
        }
        await page.getByRole("radio", { name: "Private", exact: true }).click();
        await page.getByText("Private keeps it out of links and public exports.", { exact: true }).waitFor();
      }
      for (const size of [125, 200, 100]) {
        assert.ok(await page.evaluate(size => {
          document.documentElement.style.fontSize = size + "%";
          return document.documentElement.scrollWidth <= innerWidth;
        }, size), "Overflow at question " + n + ", " + size + "%");
      }
      await button(page, n === count ? "Review intro" : "Continue").click();
    }
    if (count === 36) assert.deepEqual(types, new Set(["radio", "checkbox", "text", "textarea"]));
    await button(page, "Back to answers").waitFor();
  });
}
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

test("Home stays usable while local fonts load", async t => {
  const page = await open(t, { viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  const requests = new Set();
  page.on("request", request => requests.add(new URL(request.url())));
  let release;
  const pending = new Promise(resolve => { release = resolve; });
  await page.route("**/*.woff2", async route => {
    await pending;
    await route.continue();
  });
  const first = page.getByRole("button", { name: /^Work/ });
  try {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await first.waitFor();
    assert.equal(await page.evaluate(() => document.fonts.status), "loading");
    const box = await first.boundingBox();
    assert.ok(box.y + box.height <= 844);
    await first.press("Space");
    await page.getByRole("heading", { name: "What should they understand?" }).waitFor();
  } finally {
    release();
  }
  await page.evaluate(() => document.fonts.ready);
  assert.ok(await page.locator("#setup-question").evaluate(el => document.activeElement === el));
  for (const url of requests) {
    if (url.protocol.startsWith("http")) assert.equal(url.origin, new URL(page.url()).origin);
  }
});

test("Home starts with the included excerpt and a visible first choice, with the sample deferred", async t => {
  const page = await open(t, { viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  const requests = [];
  page.on("request", request => requests.push(request.url()));
  await page.goto("/");
  const first = page.getByRole("button", { name: /^Work/ });
  await first.waitFor();
  await page.evaluate(() => document.fonts.ready);
  const box = await first.boundingBox();
  assert.ok(box.y > 0 && box.y + box.height <= 844);
  const brand = page.getByRole("link", { name: "Parichay home" });
  assert.equal(await brand.innerText(), "Parichay");
  assert.equal(requests.some(url => /\/(SampleIntroShowcase|ManualBuilder)-/.test(url)), false);
  const quote = await page.locator("h1").textContent();
  const trigger = button(page, "Read the sample");
  const scroll = await page.evaluate(() => { window.scrollTo(0, 80); return scrollY; });
  await trigger.press("Enter");
  const firstLine = page.locator(".manual-preview-shell .type-artifact-prose").first();
  assert.equal(quote, await firstLine.innerText());
  assert.equal(await page.evaluate(() => scrollY), 0);
  await button(page, "Back to setup").press("Space");
  assert.equal(await page.evaluate(() => scrollY), scroll);
  await trigger.press("Enter");
  await firstLine.waitFor();
  assert.equal(await page.locator(".manual-preview-shell").count(), 1);
  await page.setViewportSize({ width: 320, height: 568 });
  await page.evaluate(() => document.documentElement.style.fontSize = "200%");
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.equal(await brand.innerText(), "Parichay");
  assert.equal(await overflow(), 0);
  await button(page, "Back to setup").press("Space");
  assert.equal(await overflow(), 0);
  await page.goto("/privacy");
  await button(page, "Open menu").click();
  await page.getByRole("link", { name: "Create your intro" }).click();
  await page.waitForURL("**/#onboarding");
  await page.locator("#onboarding:focus").waitFor();
});

for (const path of ["/how-it-works", "/privacy"]) {
  test(path + " explains visibility in one reading column without opening disclosures", async t => {
    const page = await open(t, { viewport: { width: 1024, height: 768 } });
    await page.goto(path);
    const main = page.getByRole("main");
    const heading = await main.locator("h1").boundingBox();
    assert.ok(heading.width >= 560 && heading.width <= 42 * 16);
    assert.equal(heading.x * 2 + heading.width, 1024);
    const text = await main.innerText();
    assert.match(text, /Share\b.*included/is);
    assert.match(text, /Private copy/);
    assert.match(text, /Hide\b.*omitted/is);
    if (path === "/how-it-works") {
      assert.equal(await page.getByRole("link", { name: "Create your intro" }).count(), 1);
    }
    await page.setViewportSize({ width: 320, height: 568 });
    await page.evaluate(() => document.documentElement.style.fontSize = "200%");
    if (path === "/privacy") {
      assert.match(text, /Memory Mode.*refresh/is);
      assert.match(text, /URL Mode.*history/is);
      assert.match(text, /backup.*private and omitted/is);
    } else {
      assert.equal(await page.getByRole("link", { name: "Create your intro" }).count(), 1);
      assert.equal(await main.locator("blockquote").count(), 1);
      assert.equal(await main.locator("ol li").count(), 4);
      const faq = main.locator("details").first();
      assert.equal(await faq.locator("p").isVisible(), false);
      await faq.locator("summary").press("Enter");
      await faq.locator("p").waitFor();
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    if (path === "/how-it-works") {
      await main.getByRole("link", { name: "Create your intro" }).click();
      await page.locator("#onboarding:focus").waitFor();
    }
  });
}

test("setup through Send fits narrow and wide layouts, including a bottom inset", async t => {
  const page = await open(t);
  await page.goto("/");
  await page.locator("#onboarding").waitFor();
  await fit(page, "Setup");
  await page.getByRole("button", { name: /^Hard conversation/ }).click();
  await button(page, "Continue").click();
  await button(page, "Start the questions").click();
  const field = page.locator("[aria-labelledby^=question-]:is(input,textarea)");
  await field.fill("A longer answer. " + "ÉtéŁ".repeat(130));
  await fit(page, "Builder");
  await button(page, "Preview intro").click();
  await button(page, "Review sharing").last().waitFor();
  await fit(page, "Preview");
  await button(page, "Review sharing").last().click();
  await fit(page, "Review");
  await button(page, "Continue to share or save").click();
  await button(page, "Copy link").waitFor();
  assert.equal(await page.evaluate(() => window.scrollY), 0, "Send should open at the top");
  await fit(page, "Send");
  await page.setViewportSize({ width: 320, height: 420 });
  await page.evaluate(() => document.documentElement.style.setProperty("--safe-area-bottom", "34px"));
  const returnAction = button(page, "Back to sharing");
  await returnAction.waitFor();
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const bounds = await returnAction.boundingBox();
  assert.ok(bounds.y >= 0 && bounds.y + bounds.height <= 420 - 34);
  await returnAction.tap();
  assert.equal(await page.evaluate(() => window.scrollY), 0);
  const back = button(page, "Back to Review");
  await back.scrollIntoViewIfNeeded();
  await back.tap();
  await button(page, "Continue to share or save").waitFor();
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
  await page.setViewportSize({ width: 320, height: 420 });
  await page.evaluate(() => document.documentElement.style.setProperty("--safe-area-bottom", "34px"));
  assert.equal(await help.evaluate(el => getComputedStyle(el).paddingBottom), "54px");
  assert.ok(await help.evaluate(el => el.scrollWidth <= el.clientWidth));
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
  await page.getByRole("button", { name: /^Hard conversation/ }).click();
  await button(page, "Continue").focus();
  await failed;
  await button(page, "Continue").click();
  await button(page, "Start the questions").click();
  await page.locator("[data-manual-builder]").waitFor();
});

test("setup keeps choices on Back and delivers every recipient and depth", async t => {
  const page = await open(t, { viewport: { width: 320, height: 420 } });
  await page.goto("/");
  const setup = page.locator("#onboarding");
  const group = setup.getByRole("radiogroup");
  const choices = group.getByRole("radio");
  const recipients = ["Work", "Someone close", "Hard conversation", "Two of us"];
  const depths = ["note", "manual", "deep"];
  const topics = ["how I communicate", "how I work best", "what I need when stressed",
    "how I show care", "what gets misread", "what helps us get along"];

  async function checkStep(title, count, selected) {
    const heading = setup.getByRole("heading", { name: title });
    await heading.waitFor();
    assert.equal(await group.getAttribute("aria-labelledby"), await heading.getAttribute("id"));
    assert.equal(await choices.count(), count);
    assert.ok(await choices.nth(selected).isChecked());
    assert.ok(await heading.evaluate(el => {
      const box = el.getBoundingClientRect();
      return document.activeElement === el && box.top >= 0 && box.bottom <= innerHeight;
    }));
    await page.keyboard.press("Tab");
    assert.ok(await choices.nth(selected).evaluate(el => document.activeElement === el));
  }

  for (const [i, mode] of ["work", "me", "talk", "us"].entries()) {
    for (const [j, depth] of depths.entries()) {
      const audience = setup.getByRole("button").nth(i);
      await audience.waitFor();
      assert.equal(await button(page, "Continue").count(), 0);
      const topic = (i * 3 + j) % topics.length;
      if (j === 0) {
        await setup.getByRole("button").first().focus();
        for (let n = 0; n < i; n++) await page.keyboard.press("Tab");
        await page.keyboard.press("Enter");
        await checkStep("What should they understand?", 6, 0);
        for (let n = 0; n < topic; n++) await page.keyboard.press("ArrowDown");
        await page.keyboard.press("Tab");
        await page.keyboard.press("Tab");
        await page.keyboard.press("Enter");
        await checkStep("How many questions would you like?", 3, 1);
        await page.keyboard.press("ArrowUp");
        await page.keyboard.press("Tab");
        await page.keyboard.press("Enter");
        await checkStep("What should they understand?", 6, topic);
        await button(page, "Back").press("Enter");
        assert.ok(await audience.evaluate(el => el === document.activeElement));
        await button(page, "Read the sample").press("Enter");
        await button(page, "Back to setup").press("Enter");
        await audience.press("Enter");
        await checkStep("What should they understand?", 6, topic);
        await button(page, "Continue").press("Enter");
        await checkStep("How many questions would you like?", 3, 0);
        await page.keyboard.press("Tab");
        await page.keyboard.press("Tab");
        await page.keyboard.press("Enter");
      } else {
        const act = j === 1 ? "tap" : "click";
        await audience[act]();
        await choices.nth(topic)[act]();
        await button(page, "Continue")[act]();
        for (const count of [5, 12, 36]) await group.getByText(count + " questions").waitFor();
        await choices.nth(j)[act]();
        await button(page, "Start the questions")[act]();
      }
      await page.locator("[data-manual-builder]").waitFor();
      assert.equal(new URL(page.url()).pathname, "/manual/" + mode);
      assert.deepEqual(await page.evaluate(() => history.state.usr), {
        mode, onboarding: { recipient: recipients[i].toLowerCase(), misunderstanding: topics[topic], depth },
      });
      await page.getByText("1 / " + [5, 12, 36][j], { exact: true }).first().waitFor({ state: "attached" });
      await button(page, "Exit intro").click();
    }
  }
});
