declare module "pdfkit/output" {
  export function toBlob(document: PDFKit.PDFDocument): Promise<Blob>;
}
