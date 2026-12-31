/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import PDFDocument from "pdfkit";
import { toBlob } from "pdfkit/output";
import type { ComposedManual } from "./schemaTypes";

async function font(name: string) {
  const response = await fetch(import.meta.env.BASE_URL + "fonts/" + name);
  if (!response.ok) throw new Error("Font unavailable");
  return response.arrayBuffer();
}

export async function createPDF(manual: ComposedManual) {
  const [serif, sans] = await Promise.all([font("ParichaySerif.otf"), font("Geist.ttf")]);
  const privateCopy = manual.artifactFormat === "private" ||
    manual.sections.some(section => section.details.some(detail => detail.isPrivate));
  const doc = new PDFDocument({
    size: "A4",
    margins: { top: 64, bottom: 74, left: 60, right: 60 },
    font: "",
    autoFirstPage: false,
    bufferPages: true,
    info: { Title: manual.title, Creator: "Parichay" },
  });
  doc.registerFont("prose", serif).registerFont("label", sans);
  doc.on("pageAdded", () => {
    doc.rect(0, 0, doc.page.width, doc.page.height).fill("#fbf8f1");
    // PDFKit continues long paragraphs immediately after painting the new page.
    doc.fillColor("#2b2423");
  });
  doc.addPage();
  const bottom = doc.page.height - doc.page.margins.bottom;
  const prose = () => doc.font("prose").fontSize(12.5).fillColor("#2b2423");
  const label = () => doc.font("label").fontSize(9).fillColor("#665d58");
  const options = { lineGap: 4 };
  const date = new Date(manual.updatedAt).toLocaleDateString(undefined, { dateStyle: "long" });
  label().fillColor("#742e38").text("PARICHAY", { characterSpacing: 2 });
  doc.y += 13;
  doc.font("prose").fontSize(33).fillColor("#742e38").text(manual.title, { lineGap: 1 });
  doc.y += 8;
  label().text(`For ${manual.audience}   ·   ${date}`);
  doc.y += 14;
  doc.moveTo(60, doc.y).lineTo(doc.page.width - 60, doc.y).lineWidth(0.75).stroke("#ded8cf");

  function paragraph(text: string, privateAnswer = false, heading?: string) {
    const height = prose().heightOfString(text, options);
    const headingHeight = heading ? doc.font("label").fontSize(14).heightOfString(heading) + 10 : 0;
    // Keep short notes whole and reserve the first lines of longer answers with the heading.
    const required = headingHeight + (privateAnswer ? 18 : 0) + (height <= 220 ? height : 55);
    const gap = heading ? 24 : 12;
    if (doc.y + gap + required > bottom) doc.addPage();
    else doc.y += gap;
    if (heading) {
      doc.font("label").fontSize(14).fillColor("#742e38").text(heading);
      doc.y += 10;
    }
    if (privateAnswer) label().fillColor("#67445e").text("Private answer", { lineGap: 4 });
    prose().text(text, options);
  }

  for (const section of manual.sections) {
    section.details.forEach((detail, index) =>
      paragraph(detail.text, detail.isPrivate, index === 0 ? section.title : undefined));
  }
  for (const summary of manual.recognitionSummaries) paragraph(summary);
  const { start, count } = doc.bufferedPageRange();
  for (let page = 0; page < count; page++) {
    doc.switchToPage(start + page);
    const footer = doc.page.height - 47;
    doc.moveTo(60, footer - 10).lineTo(doc.page.width - 60, footer - 10).lineWidth(0.75).stroke("#ded8cf");
    const credits = privateCopy ? "Private copy   ·   Made with Parichay" : "Made with Parichay";
    label().text(credits, 60, footer, { lineBreak: false });
    if (count > 1) {
      const numbering = `${page + 1} / ${count}`;
      doc.text(numbering, doc.page.width - 60 - doc.widthOfString(numbering), footer, { lineBreak: false });
    }
  }
  const result = toBlob(doc);
  doc.end();
  return result;
}
