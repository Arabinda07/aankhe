import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { chromium, firefox, webkit } from "playwright";
import { preview } from "vite";

const engine = process.env.PLAYWRIGHT_BROWSER ?? "chromium";

const answers = {
  T_M_01: "OpeningMark",
  T_M_02: "ExcludedMark",
  T_M_03: "MiddleMark",
  T_M_04: "PrivateMark",
  T_M_05: "HiddenMark",
  T_M_07: "SafetyMark",
  T_M_12: "ClosingMark",
};
const draft = {
  mode: "talk", answers, updatedAt: "2024-08-03T12:00:00.000Z",
  answerNotes: Object.fromEntries(Object.entries(answers).map(([id, value]) =>
    [id, value + "Note. " + "We can take one question at a time. ".repeat(6)])),
  visibilityByQuestion: {
    T_M_01: "share", T_M_02: "share", T_M_03: "share", T_M_04: "private",
    T_M_05: "hide", T_M_07: "share", T_M_12: "share",
  },
  excludedSections: ["perspective"],
};

function checkContent(text, format) {
  const compact = text.replace(/\s/g, "").toLowerCase();
  for (const marker of Object.values(answers)) {
    const visible = !["HiddenMark", "ExcludedMark"].includes(marker)
      && (marker !== "PrivateMark" || format === "private")
      && (marker !== "ClosingMark" || format !== "summary");
    assert.equal(compact.split(marker.toLowerCase()).length - 1, visible ? 2 : 0, marker);
    assert.equal(compact.includes(marker.toLowerCase() + "note"), visible, marker + "Note");
  }
  assert.match(compact, /madewithparichay/);
  assert.doesNotMatch(compact, /reviewsharing|yourintroisready|exportimage|copylink|editthisintro|sharedintropage|saveprivatefile|showqrcode|backtoanswers/);
}

async function printPDF(page, format, name) {
  if (engine !== "chromium") {
    await page.emulateMedia({ media: "print" });
    checkContent(await page.locator("body").innerText(), format);
    await page.emulateMedia({ media: "screen" });
    return;
  }
  const path = `coverage/exports/${name}.pdf`;
  await page.pdf({ path, format: "A4", printBackground: false });
  const text = execFileSync("pdftotext", ["-enc", "UTF-8", path, "-"], { encoding: "utf8", windowsHide: true });
  checkContent(text, format);
  const pages = text.trim().split("\f");
  assert.ok(pages.length >= 2 && pages.every(s => s.trim()), "Expected a multipage PDF without blank pages");
  console.log(name, pages.length, "PDF pages");
}

async function savePNG(page, button, format, name) {
  const printCount = await page.evaluate(() => window.printCount);
  const [download] = await Promise.all([page.waitForEvent("download"), button.dblclick()]);
  assert.equal(await page.evaluate(() => window.printCount), printCount, "Saving an image triggered print");
  const path = `coverage/exports/${name}.png`;
  await download.saveAs(path);
  assert.equal(download.suggestedFilename(), `parichay-${format === "private" ? "private" : "included"}-intro-talk.png`);
  const result = await page.evaluate(async base64 => {
    const image = new Image();
    image.src = "data:image/png;base64," + base64;
    await image.decode();
    const { width, height } = image;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(image, 0, 0);
    const background = ctx.getImageData(width / 2, 10, 1, 1).data[0];
    function ink(y, h) {
      const pixels = ctx.getImageData(width / 4, y, width / 2, h).data;
      let count = 0;
      for (let i = 0; i < pixels.length; i += 4) {
        if (Math.abs(pixels[i] - background) > 55) count++;
      }
      return count;
    }
    return {
      width, height, background, title: ink(40, 500), footer: ink(height - 275, 220),
      text: window.exportedText,
    };
  }, readFileSync(path).toString("base64"));
  checkContent(result.text, format);
  assert.ok(result.width >= 768 && result.height > 2500, "PNG must include the unclipped document");
  assert.ok(result.title > 100 && result.footer > 100, "PNG must have ink at both ends");
  assert.equal(result.background < 128, await page.locator("html.dark").count() === 1);
  console.log(name, result.width, "×", result.height, "PNG");
}

test("print and image outputs use only the selected format on desktop and mobile", async t => {
  mkdirSync("coverage/exports", { recursive: true });
  const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
  t.after(() => server.close());
  const browser = await ({ chromium, firefox, webkit })[engine].launch();
  t.after(() => browser.close());
  const url = `http://127.0.0.1:${server.httpServer.address().port}/manual/talk`;
  for (const width of [390, 1280]) {
    for (const colorScheme of ["dark", "light"]) {
      const mobile = width < 640;
      const label = `${engine}-${width}-${colorScheme}`;
      await t.test(label, async t => {
        const page = await browser.newPage({
          viewport: { width, height: 844 }, colorScheme, hasTouch: mobile, isMobile: mobile && engine !== "firefox", reducedMotion: "reduce",
        });
        t.after(() => page.close());
        page.setDefaultTimeout(30000);
        const errors = [];
        let downloads = 0;
        page.on("download", () => downloads++);
        page.on("pageerror", error => errors.push(error.message));
        page.on("console", msg => {
          if (msg.type() === "error" && /Content Security Policy/i.test(msg.text())) errors.push(msg.text());
        });
        await page.addInitScript(() => {
          // Inspect the exact SVG rasterized by html-to-image, without changing its output.
          const serialize = XMLSerializer.prototype.serializeToString;
          XMLSerializer.prototype.serializeToString = function (node) {
            const document = node.querySelector?.("foreignObject .manual-preview-shell");
            if (document) window.exportedText = document.textContent;
            return serialize.call(this, node);
          };
          window.printCount = 0;
          window.addEventListener("beforeprint", () => window.printCount++);
          window.addEventListener("securitypolicyviolation", e => window.violation = e.violatedDirective);
        });
        const button = name => page.getByRole("button", { name, exact: true });
        await page.goto(url);
        await page.locator('input[type="file"]').setInputFiles({
          name: "sample.json", mimeType: "application/json",
          buffer: Buffer.from(JSON.stringify({ schema: "parichay.manual.v1", state: draft })),
        });
        await page.getByText("Draft restored in Memory Mode.").waitFor();
        await button(mobile ? "Preview" : "Preview intro").click();
        assert.equal(await page.locator("html").getAttribute("data-theme-resolved"), colorScheme);
        await page.getByRole("radio", { name: "What I see" }).click();
        await page.getByText(/PrivateMarkNote/).first().waitFor();
        await printPDF(page, "full", label + "-personal-preview");
        await button("Review sharing").last().click();
        for (const [format, title] of [["private", "Private copy"], ["summary", "Summary intro"], ["full", "Full intro"]]) {
          if (format === "full") await page.getByRole("radio", { name: /^Private copy/ }).click();
          await page.getByRole("radio", { name: new RegExp("^" + title) }).click();
          await button("Continue to Send / Export").click();
          const name = label + "-" + format;
          const isPrivate = format === "private";
          const image = button(isPrivate ? "Save private image" : "Save included image");
          await image.waitFor();
          if (engine === "chromium") {
            const count = await page.evaluate(() => window.printCount);
            await button(isPrivate ? "Print private copy" : "Print included PDF").click();
            assert.equal(await page.evaluate(() => window.printCount), count + 1);
          }
          await printPDF(page, format, name);
          await savePNG(page, mobile && !isPrivate ? button("Export image") : image, format, name);
          if (format !== "full") await button(mobile ? "Back to Review" : "Review sharing").click();
        }
        assert.equal(downloads, 3);
        assert.equal(await page.evaluate(() => window.violation), undefined);
        assert.deepEqual(errors, []);
      });
    }
  }
});
