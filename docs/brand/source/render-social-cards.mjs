import { chromium } from "playwright";
import { copyFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const root = resolve(".");
const html = pathToFileURL(resolve("docs/brand/source/og-card.html")).href;
const wide = pathToFileURL(resolve("docs/brand/source/og-scene-wide.jpg")).href;
const square = pathToFileURL(resolve("docs/brand/source/og-scene-square.jpg")).href;

const browser = await chromium.launch();

async function render({ width, height, scene, out, layout, sentence }) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await page.goto(html);
  await page.addStyleTag({
    content: `:root { --w: ${width}px; --h: ${height}px; }`,
  });
  await page.evaluate(({ layout, sentence, scene }) => {
    document.body.className = layout;
    document.querySelector(".art img").src = scene;
    if (sentence) document.querySelector("h1").innerHTML = sentence;
  }, { layout, sentence, scene });
  await page.evaluate(async () => {
    await document.fonts.ready;
    const image = document.querySelector(".art img");
    if (!image.complete) {
      await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = reject;
      });
    }
    await image.decode();
  });
  await page.screenshot({ path: resolve(out), type: "png" });
  await page.close();
}

const fullSentence = "When I’m having a hard time, it helps if you <em>give me space and stay nearby quietly.</em>";
const shortSentence = "When I’m having a hard time, it helps if you <em>give me space.</em>";

await render({
  width: 1200,
  height: 630,
  scene: wide,
  out: "public/og-image.png",
  layout: "og",
  sentence: fullSentence,
});
await render({
  width: 1200,
  height: 675,
  scene: wide,
  out: "public/twitter-image.png",
  layout: "twitter",
  sentence: fullSentence,
});
await render({
  width: 1200,
  height: 1200,
  scene: square,
  out: "public/og-square.png",
  layout: "square",
  sentence: shortSentence,
});
await copyFile(resolve("public/og-image.png"), resolve("docs/brand/source/og-master.png"));
await browser.close();
console.log("wrote social cards");
