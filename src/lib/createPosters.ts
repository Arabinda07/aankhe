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
const PAPER = "#FBF8F1";
const INK = "#2B2423";
const LAC = "#862F39";
const PLUM = "#64405F";
const MUTED = "#665D58";
const BORDER = "#DED8CF";
const SANS = '"Geist", system-ui, sans-serif';
const SERIF = '"Source Serif 4", Georgia, serif';
const graphemes = new Intl.Segmenter(undefined, { granularity: "grapheme" });

type Metrics = {
  title: number;
  titleLead: number;
  meta: number;
  heading: number;
  headingLead: number;
  prose: number;
  proseLead: number;
  lead: number;
  leadLine: number;
  afterTitle: number;
  afterMeta: number;
  afterHeading: number;
  afterProse: number;
  afterSection: number;
  startY: number;
};

const LETTER: Metrics = {
  title: 76, titleLead: 82, meta: 27, heading: 32, headingLead: 42,
  prose: 36, proseLead: 50, lead: 44, leadLine: 58,
  afterTitle: 56, afterMeta: 88, afterHeading: 54, afterProse: 74, afterSection: 12,
  startY: 256,
};

const CARD: Metrics = {
  title: 92, titleLead: 100, meta: 29, heading: 38, headingLead: 48,
  prose: 42, proseLead: 60, lead: 52, leadLine: 70,
  afterTitle: 72, afterMeta: 128, afterHeading: 70, afterProse: 100, afterSection: 40,
  startY: 318,
};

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

function proseChars(manual: ComposedManual) {
  return manual.sections.reduce((sum, section) =>
    sum + section.details.reduce((inner, detail) => inner + detail.text.length, 0), 0)
    + manual.recognitionSummaries.join("").length;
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
    document.fonts.load(`italic 460 32px ${SERIF}`),
    document.fonts.load(`500 24px ${SANS}`),
  ]);

  const pages: Blob[] = [];
  const title = documentTitles[mode];
  const privateCopy = manual.artifactFormat === "private" ||
    manual.sections.some(section => section.details.some(detail => detail.isPrivate));
  const shortCard = proseChars(manual) < 420 && manual.sections.length <= 3;
  let metrics = shortCard ? CARD : LETTER;
  let y = 0;
  let pageHasBody = false;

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
      label(privateCopy ? "Private copy" : "SUMMARY", 104, 750, privateCopy ? PLUM : MUTED);
    }
    if (pages.length) label(title, 152);
    rule(pages.length ? 182 : 136);
    y = pages.length ? 236 : metrics.startY;
    pageHasBody = false;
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

  function lineCount(text: string, font: string) {
    context.font = font;
    return wrap(context, text).length;
  }

  function blockHeight(lines: number, lineHeight: number) {
    return Math.max(0, lines - 1) * lineHeight;
  }

  async function ensure(height: number) {
    if (y + height <= LAST_BASELINE) return;
    if (!pageHasBody) return;
    await finishPage();
    startPage();
  }

  async function drawLines(text: string, font: string, lineHeight: number, color: string) {
    context.font = font;
    const lines = wrap(context, text);
    const full = blockHeight(lines.length, lineHeight);
    if (full <= LAST_BASELINE - 236 && y + full > LAST_BASELINE && pageHasBody) {
      await finishPage();
      startPage();
    }

    for (let index = 0; index < lines.length; ) {
      const remaining = lines.length - index;
      const room = Math.floor((LAST_BASELINE - y) / lineHeight) + 1;
      if (room <= 0 || (room < remaining && room < 2 && pageHasBody)) {
        await finishPage();
        startPage();
        continue;
      }
      let take = Math.min(remaining, Math.max(1, room));
      if (remaining - take === 1 && take > 1) take -= 1;
      if (take < remaining && take < 2 && pageHasBody) {
        await finishPage();
        startPage();
        continue;
      }
      for (let n = 0; n < take; n++, index++) {
        if (n > 0) y += lineHeight;
        context.font = font;
        context.fillStyle = color;
        context.fillText(lines[index], INSET, y);
        pageHasBody = true;
      }
      if (index < lines.length) {
        await finishPage();
        startPage();
      }
    }
  }

  async function render() {
    pages.length = 0;
    startPage();
    await drawLines(title, `${metrics.title}px ${SERIF}`, metrics.titleLead, INK);
    y += metrics.afterTitle;
    const date = new Intl.DateTimeFormat(undefined, { dateStyle: "long" }).format(new Date(manual.updatedAt));
    await drawLines(`For ${manual.audience}   ·   ${date}`, `${metrics.meta}px ${SANS}`, 38, MUTED);
    y += metrics.afterMeta;

    let firstProse = true;
    for (const section of manual.sections) {
      const headingFont = `italic 460 ${metrics.heading}px ${SERIF}`;
      const upcomingLead = firstProse;
      const first = section.details[0];
      const firstFont = upcomingLead ? `${metrics.lead}px ${SERIF}` : `${metrics.prose}px ${SERIF}`;
      const firstLead = upcomingLead ? metrics.leadLine : metrics.proseLead;
      const keep = metrics.afterHeading + (first?.isPrivate ? 48 : 0) +
        blockHeight(Math.min(2, first ? lineCount(first.text, firstFont) : 1), firstLead);
      await ensure(metrics.headingLead + keep);
      await drawLines(section.title, headingFont, metrics.headingLead, INK);
      y += metrics.afterHeading;
      for (const detail of section.details) {
        if (detail.isPrivate) {
          await ensure(72);
          label("Private answer", y, INSET, PLUM);
          y += 48;
          pageHasBody = true;
        }
        const lead = firstProse;
        firstProse = false;
        await drawLines(
          detail.text,
          lead ? `${metrics.lead}px ${SERIF}` : `${metrics.prose}px ${SERIF}`,
          lead ? metrics.leadLine : metrics.proseLead,
          INK,
        );
        y += metrics.afterProse;
      }
      y += metrics.afterSection;
    }
    for (const summary of manual.recognitionSummaries) {
      await drawLines(summary, `${metrics.prose}px ${SERIF}`, metrics.proseLead, INK);
      y += metrics.afterProse;
    }
    await finishPage();
  }

  await render();
  if (shortCard && pages.length > 1) {
    metrics = LETTER;
    await render();
  }
  return pages;
}
