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

function proseChars(manual: ComposedManual) {
  return manual.sections.reduce((sum, section) =>
    sum + section.details.reduce((inner, detail) => inner + detail.text.length, 0), 0)
    + manual.recognitionSummaries.join("").length;
}

export async function createPDF(manual: ComposedManual) {
  const [serif, italic, sans] = await Promise.all([
    font("ParichaySerif.otf"), font("ParichaySerif-Italic.ttf"), font("Geist.ttf"),
  ]);
  const privateCopy = manual.artifactFormat === "private" ||
    manual.sections.some(section => section.details.some(detail => detail.isPrivate));
  const short = proseChars(manual) < 420 && manual.sections.length <= 3;
  const doc = new PDFDocument({
    size: "A4",
    margins: { top: short ? 80 : 64, bottom: 74, left: 64, right: 64 },
    font: "",
    autoFirstPage: false,
    bufferPages: true,
    info: { Title: manual.title, Creator: "Parichay" },
  });
  doc.registerFont("prose", serif).registerFont("italic", italic).registerFont("label", sans);
  doc.on("pageAdded", () => {
    doc.rect(0, 0, doc.page.width, doc.page.height).fill("#FBF8F1");
    // PDFKit continues long paragraphs immediately after painting the new page.
    doc.fillColor("#2B2423");
  });
  doc.addPage();
  const bottom = doc.page.height - doc.page.margins.bottom;
  const bodySize = short ? 16 : 12.5;
  const leadSize = short ? 20 : 14.5;
  const headingSize = short ? 17.5 : 14.5;
  const titleSize = short ? 42 : 33;
  const prose = (size = bodySize) => doc.font("prose").fontSize(size).fillColor("#2B2423");
  const label = () => doc.font("label").fontSize(9).fillColor("#665D58");
  const options = { lineGap: short ? 8 : 4 };
  const date = new Date(manual.updatedAt).toLocaleDateString(undefined, { dateStyle: "long" });
  const headerY = doc.y;
  const left = doc.page.margins.left;
  label().fillColor("#862F39").text("PARICHAY", { characterSpacing: 2 });
  if (privateCopy) {
    const mark = "Private copy";
    const markY = doc.y;
    label().fillColor("#64405F").text(mark, doc.page.width - left - doc.widthOfString(mark), headerY, { lineBreak: false });
    doc.x = left;
    doc.y = markY;
  }
  doc.y += short ? 22 : 13;
  doc.font("prose").fontSize(titleSize).fillColor("#2B2423").text(manual.title, { lineGap: 1 });
  doc.y += short ? 14 : 8;
  label().text(`For ${manual.audience}   ·   ${date}`);
  doc.y += short ? 24 : 14;
  doc.moveTo(left, doc.y).lineTo(doc.page.width - left, doc.y).lineWidth(0.75).stroke("#DED8CF");

  let sectionTitle = "";
  let firstProse = true;

  function heading(text: string) {
    doc.font("italic").fontSize(headingSize).fillColor("#2B2423").text(text);
    doc.y += short ? 14 : 10;
  }

  function paragraph(text: string, privateAnswer = false, nextHeading?: string) {
    const size = firstProse ? leadSize : bodySize;
    const height = prose(size).heightOfString(text, options);
    const headingHeight = nextHeading ? doc.font("italic").fontSize(headingSize).heightOfString(nextHeading) + 10 : 0;
    const pageRoom = bottom - doc.page.margins.top;
    // Keep short notes whole and reserve the first lines of longer answers with the heading.
    const required = headingHeight + (privateAnswer ? 18 : 0) + (height <= pageRoom - 40 ? height : 55);
    const gap = nextHeading ? (short ? 48 : 24) : (short ? 24 : 12);
    if (doc.y + gap + required > bottom) {
      doc.addPage();
      if (!nextHeading && sectionTitle) heading(sectionTitle);
    } else doc.y += gap;
    if (nextHeading) {
      sectionTitle = nextHeading;
      heading(nextHeading);
    }
    if (privateAnswer) label().fillColor("#64405F").text("Private answer", { lineGap: 4 });
    firstProse = false;
    prose(size).text(text, options);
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
    const inset = doc.page.margins.left;
    doc.moveTo(inset, footer - 10).lineTo(doc.page.width - inset, footer - 10).lineWidth(0.75).stroke("#DED8CF");
    const credits = privateCopy ? "Private copy   ·   Made with Parichay" : "Made with Parichay";
    label().text(credits, inset, footer, { lineBreak: false });
    if (count > 1) {
      const numbering = `${page + 1} / ${count}`;
      doc.text(numbering, doc.page.width - inset - doc.widthOfString(numbering), footer, { lineBreak: false });
    }
  }
  const result = toBlob(doc);
  doc.end();
  return result;
}
