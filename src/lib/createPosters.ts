/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { documentTitles } from "./documentTitles";
import type { ComposedManual, ModeId } from "./schemaTypes";

const WIDTH = 1080;
const HEIGHT = 1350;
const INSET = 96;
const LAST_BASELINE = 1172;
const PAPER = "#fbf8f1";
const INK = "#2b2423";
const LAC = "#742e38";
const PLUM = "#64405f";
const MUTED = "#665d58";
const BORDER = "#ded8cf";
const SANS = '"Geist", system-ui, sans-serif';
const SERIF = '"Source Serif 4", Georgia, serif';
const graphemes = new Intl.Segmenter(undefined, { granularity: "grapheme" });

function wrap(ctx: CanvasRenderingContext2D, text: string): string[] {
  const fits = (line: string) => ctx.measureText(line).width <= WIDTH - INSET * 2;
  return text.split(/\r\n?|\n/u).flatMap(paragraph => {
    const lines: string[] = [];
    let line = "";
    for (const word of paragraph.match(/\S+|[^\S\n]+/gu) ?? []) {
      if (fits(line + word)) {
        line += word;
        continue;
      }
      if (line.trim()) lines.push(line.trimEnd());
      line = "";
      if (!word.trim()) continue;
      if (fits(word)) {
        line = word;
        continue;
      }
      for (const { segment } of graphemes.segment(word)) {
        if (line && !fits(line + segment)) {
          lines.push(line);
          line = "";
        }
        line += segment;
      }
    }
    if (line || !lines.length) lines.push(line.trimEnd());
    return lines;
  });
}

export async function createPosters(manual: ComposedManual, mode: ModeId): Promise<Blob[]> {
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  const context = ctx;
  await Promise.all([
    document.fonts.load(`36px ${SERIF}`),
    document.fonts.load(`500 24px ${SANS}`),
  ]);
  const pages: Blob[] = [];
  const title = documentTitles[mode];
  const privateCopy = manual.artifactFormat === "private" ||
    manual.sections.some(section => section.details.some(detail => detail.isPrivate));
  let y = 0;

  function label(text: string, baseline: number, x = INSET, color = MUTED) {
    context.font = `500 24px ${SANS}`;
    context.fillStyle = color;
    context.fillText(text, x, baseline);
  }

  function rule(top: number) {
    context.fillStyle = BORDER;
    context.fillRect(INSET, top, WIDTH - INSET * 2, 2);
  }

  function startPage() {
    context.fillStyle = PAPER;
    context.fillRect(0, 0, WIDTH, HEIGHT);
    label("PARICHAY", 104, INSET, LAC);
    if (privateCopy || manual.artifactFormat === "summary") {
      label(privateCopy ? "PRIVATE COPY" : "SUMMARY", 104, 750, privateCopy ? PLUM : MUTED);
    }
    if (pages.length) label(title, 152);
    rule(pages.length ? 182 : 136);
    y = pages.length ? 236 : 256;
  }

  async function finishPage() {
    rule(1230);
    label("Made with Parichay", 1282);
    label(String(pages.length + 1), 1282, 952);
    const page = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("Poster encoding failed")), "image/png");
    });
    pages.push(page);
  }

  async function reserve(height: number) {
    if (y + height <= LAST_BASELINE) return;
    await finishPage();
    startPage();
  }

  async function draw(text: string, font: string, lineHeight: number, color: string) {
    context.font = font;
    const lines = wrap(context, text);
    for (const [index, line] of lines.entries()) {
      if (index > 0) y += lineHeight;
      await reserve(0);
      context.font = font;
      context.fillStyle = color;
      context.fillText(line, INSET, y);
    }
  }

  startPage();
  await draw(title, `76px ${SERIF}`, 82, LAC);
  y += 56;
  const date = new Intl.DateTimeFormat(undefined, { dateStyle: "long" }).format(new Date(manual.updatedAt));
  await draw(`For ${manual.audience}   ·   ${date}`, `27px ${SANS}`, 38, MUTED);
  y += 88;
  for (const section of manual.sections) {
    await reserve(138);
    await draw(section.title, `500 30px ${SANS}`, 40, LAC);
    y += 54;
    for (const detail of section.details) {
      if (detail.isPrivate) {
        await reserve(72);
        label("PRIVATE ANSWER", y, INSET, PLUM);
        y += 48;
      }
      await draw(detail.text, `36px ${SERIF}`, 50, INK);
      y += 74;
    }
    y += 12;
  }
  for (const summary of manual.recognitionSummaries) {
    await draw(summary, `36px ${SERIF}`, 50, INK);
    y += 74;
  }
  await finishPage();
  return pages;
}
