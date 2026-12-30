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
  const doc = new PDFDocument({ size: "A4", margin: 60, font: "", autoFirstPage: false });
  doc.registerFont("prose", serif).registerFont("label", sans);
  doc.on("pageAdded", () => {
    doc.rect(0, 0, doc.page.width, doc.page.height).fill("#fbf8f1");
    // PDFKit continues long paragraphs immediately after painting the new page.
    doc.fillColor("#2b2423");
  });
  doc.addPage();
  const bottom = doc.page.height - 60;
  const prose = () => doc.font("prose").fontSize(12).fillColor("#2b2423");
  const label = () => doc.font("label").fontSize(10).fillColor("#715b55");
  const options = { lineGap: 3 };
  const date = new Date(manual.updatedAt).toLocaleDateString(undefined, { dateStyle: "long" });
  doc.font("prose").fontSize(29).fillColor("#742e38").text(manual.title);
  label().text(`For ${manual.audience}   ·   ${date}`);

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
  if (doc.y + 40 > bottom) doc.addPage();
  doc.y += 24;
  label().text("Made with Parichay.");
  const result = toBlob(doc);
  doc.end();
  return result;
}
