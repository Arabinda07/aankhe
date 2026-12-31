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
  answerNotes: {
    ...Object.fromEntries(Object.entries(answers).map(([id, value]) =>
      [id, value + "Note. " + "We can take one question at a time. ".repeat(id === "T_M_04" ? 80 : 18)])),
    T_M_06: "NoteOnlyMark\n" + "x".repeat(180) + " EndMark",
  },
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
  assert.match(compact, /noteonlymarkx{180}endmark/);
  assert.equal(compact.includes("privateanswer"), format === "private");
  assert.doesNotMatch(compact, /reviewsharing|previewyourintro|saveimage|copylink|editacopy|sharedintropage|downloadbackup|showqrcode|backtoanswers/);
}

async function printPDF(page, format, name) {
  await page.emulateMedia({ media: "print" });
  const colors = await page.locator("html, body, #root, [data-print-root] article").evaluateAll(nodes =>
    nodes.map(node => [getComputedStyle(node).backgroundColor, getComputedStyle(node).color]));
  for (const pair of colors) {
    assert.deepEqual(pair, ["rgb(251, 248, 241)", "rgb(43, 36, 35)"], "Print uses light paper and dark ink");
  }
  if (engine !== "chromium") {
    checkContent(await page.locator("body").innerText(), format);
    await page.emulateMedia({ media: null });
    return;
  }
  const openings = await page.locator("[data-print-root] section").evaluateAll(sections =>
    sections.map(section => {
      const heading = section.firstElementChild.textContent;
      const start = section.querySelector(".type-artifact-prose").textContent.slice(0, 24);
      return (heading + start).replace(/\s/g, "");
    }));
  const size = page.viewportSize().width === 1024 ? "Letter" : "A4";
  await page.emulateMedia({ media: null });
  for (const printBackground of [true, false]) {
    const path = `coverage/exports/${name}-${size}-${printBackground ? "on" : "off"}.pdf`;
    await page.pdf({ path, format: size, printBackground });
    checkPDF(path, format, openings);
  }
}

function checkPDF(path, format, openings) {
  const text = execFileSync("pdftotext", ["-enc", "UTF-8", path, "-"], { encoding: "utf8", windowsHide: true });
  checkContent(text, format);
  if (path.endsWith("-download.pdf")) assert.doesNotMatch(text, /https?:|localhost|\d+:\d{2}/i);
  const pages = text.trim().split("\f");
  assert.ok(pages.some(page => /NoteOnlyMarkx{180}EndMark/.test(page.replace(/\s/g, ""))),
    "Keep the short standalone note together");
  assert.ok(pages.length >= 2 && pages.every(s => s.trim()), "Expected a multipage PDF without blank pages");
  if (path.endsWith("-download.pdf")) {
    for (const [index, page] of pages.entries()) {
      assert.match(page, new RegExp(`\\b${index + 1}\\s*/\\s*${pages.length}\\b`));
    }
  }
  for (const opening of openings) {
    assert.ok(pages.some(page => page.replace(/\s/g, "").includes(opening)), "Detached section heading: " + opening);
  }
  if (format !== "summary") {
    assert.match(pages.at(-1), /ClosingMarkNote[\s\S]*Made with Parichay/);
  }
  if (format === "private") {
    assert.doesNotMatch(text, /How to talk with me|demand or a diagnosis/);
    assert.doesNotMatch(text, /Private answer\s*\f/);
  }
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
    // Compare decoded pixels, since PNG metadata can vary between downloads.
    const pixels = ctx.getImageData(0, 0, width, height).data;
    return {
      digest: Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", pixels))),
      width, height, background, title: ink(40, 500), footer: ink(height - 275, 220),
      text: window.exportedText,
    };
  }, readFileSync(path).toString("base64"));
  checkContent(result.text, format);
  assert.ok(result.width >= 768 && result.height > 2500, "PNG must include the unclipped document");
  assert.ok(result.width * result.height <= 16_000_000);
  assert.equal(await page.locator("[data-exporting]").count(), 0);
  assert.ok(result.title > 100 && result.footer > 100, "PNG must have ink at both ends");
  assert.equal(result.background < 128, await page.locator("html.dark").count() === 1);
  console.log(name, result.width, "×", result.height, "PNG");
  return result.digest;
}

test("PDF, print and image outputs use only the selected format on desktop and mobile", async t => {
  mkdirSync("coverage/exports", { recursive: true });
  const server = await preview({ preview: { host: "127.0.0.1", port: 0 } });
  t.after(() => server.close());
  const browser = await ({ chromium, firefox, webkit })[engine].launch();
  t.after(() => browser.close());
  const url = `http://127.0.0.1:${server.httpServer.address().port}/manual/talk`;
  const compositions = new Map();
  for (const width of [390, 1024, 1440]) {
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
        if (label === "chromium-390-dark") {
          await page.evaluate(async () => { await navigator.serviceWorker.ready; });
          await page.reload();
          assert.ok(await page.evaluate(() => !!navigator.serviceWorker.controller));
          await page.context().setOffline(true);
        }
        await page.locator('input[type="file"]').setInputFiles({
          name: "sample.json", mimeType: "application/json",
          buffer: Buffer.from(JSON.stringify({ schema: "parichay.manual.v1", state: draft })),
        });
        await page.getByText("Draft restored in Memory Mode.").waitFor();
        await button(mobile ? "Preview" : "Preview intro").click();
        assert.equal(await page.locator("html").getAttribute("data-theme-resolved"), colorScheme);
        await button("Download PDF").waitFor();
        await button("Save poster").waitFor();
        assert.equal(await page.getByText(/PrivateMarkNote/).count(), 0);
        await button("Change what’s included").last().click();
        for (const [format, title] of [["private", "Private copy"], ["summary", "Summary intro"], ["full", "Full intro"]]) {
          await page.getByRole("radio", { name: new RegExp("^" + title) }).click();
          await button("Done").click();
          const name = label + "-" + format;
          const isPrivate = format === "private";
          const image = button(isPrivate ? "Save private full-length image" : "Save full-length image");
          await image.waitFor();
          const pdf = button(isPrivate ? "Download private PDF" : "Download PDF");
          assert.ok(await pdf.isVisible(), "Dedicated PDF action");
          if (label === "chromium-390-light" && isPrivate) {
            await page.evaluate(() => {
              const fetch = window.fetch;
              window.fetch = (...args) => {
                if (!String(args[0]).endsWith("Geist.ttf")) return fetch(...args);
                window.fetch = fetch;
                return Promise.reject(new Error("Missing font"));
              };
            });
            await pdf.click();
            await page.getByText(/Couldn’t save the PDF/).waitFor();
            assert.ok(await pdf.isEnabled());
          }
          const before = await page.evaluate(() => window.printCount);
          const [download] = await Promise.all([page.waitForEvent("download", { timeout: 8000 }), pdf.click()]);
          assert.equal(await page.evaluate(() => window.printCount), before);
          const prefix = isPrivate ? "Private - " : format === "summary" ? "Summary - " : "";
          assert.equal(download.suggestedFilename(), `${prefix}What I want to say.pdf`);
          const path = `coverage/exports/${name}-download.pdf`;
          await download.saveAs(path);
          const bytes = readFileSync(path, "latin1");
          assert.match(bytes, /\/FontFile2\b/);
          assert.match(bytes, /\/FontFile3\b/);
          const openings = await page.locator("[data-print-root] section").evaluateAll(nodes =>
            nodes.map(node => (node.firstElementChild.textContent + node.querySelector(".type-artifact-prose").textContent.slice(0, 24)).replace(/\s/g, "")));
          checkPDF(path, format, openings);
          if (isPrivate && width === 390) {
            // Text extraction alone also accepts paper-colored continuation lines.
            const pixels = execFileSync("pdftoppm", ["-gray", "-f", "2", "-l", "2", "-scale-to", "430", path]);
            assert.ok(pixels.subarray(10000, 90000).filter(value => value < 180).length > 1000,
              "Long private note must remain visible on page two");
          }
          if (isPrivate) {
            assert.equal(await button(/Copy link|QR code|message|Turn on URL Mode/i).count(), 0);
            assert.ok(await page.getByText(/Keep this file on your device/).isVisible());
          }
          if (engine === "chromium") {
            const count = await page.evaluate(() => window.printCount);
            await button(isPrivate ? "Print private copy" : "Print").click();
            assert.equal(await page.evaluate(() => window.printCount), count + 1);
          }
          await printPDF(page, format, name);
          const pixels = await savePNG(page, image, format, name);
          const key = colorScheme + format;
          if (compositions.has(key)) assert.deepEqual(pixels, compositions.get(key), "PNG depends on viewport");
          compositions.set(key, pixels);
          if (label === "chromium-390-dark" && isPrivate) {
            await button("Save private poster").click();
            const poster = page.getByRole("dialog");
            const next = poster.getByRole("button", { name: "Next page" });
            const downloadPoster = poster.getByRole("button", { name: "Download poster" });
            const path = `coverage/exports/${name}-poster.png`;
            assert.ok(await next.isEnabled(), "A long private copy needs multiple poster pages");
            await next.click();
            assert.ok(await poster.getByRole("button", { name: "Previous page" }).isEnabled());
            const [savedPoster] = await Promise.all([page.waitForEvent("download"), downloadPoster.click()]);
            await savedPoster.saveAs(path);
            const png = readFileSync(path);
            assert.equal(png.toString("ascii", 1, 4), "PNG");
            assert.equal(png.readUInt32BE(16), 1080);
            assert.equal(png.readUInt32BE(20), 1350);
            await poster.getByRole("button", { name: "Close", exact: true }).click();
          }
          if (format !== "full") await button("Change what’s included").last().click();
        }
        assert.equal(downloads, label === "chromium-390-dark" ? 7 : 6);
        assert.equal(await page.evaluate(() => window.violation), undefined);
        assert.deepEqual(errors, []);
      });
    }
  }
});
