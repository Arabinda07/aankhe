import { type RefObject, useEffect, useRef, useState } from "react";
import type { ComposedManual } from "../lib/schemaTypes";
import { documentTitles } from "../lib/documentTitles";

export function download(file: File) {
  const link = document.createElement("a");
  link.download = file.name;
  const url = URL.createObjectURL(file);
  window.setTimeout(() => URL.revokeObjectURL(url), 60000);
  link.href = url;
  link.click();
}

type Output = "PDF" | "poster" | "image";

export function useArtifactExport(manual: ComposedManual, artifactRef?: RefObject<HTMLElement | null>) {
  const exporting = useRef(false);
  const [busy, setBusy] = useState<Output | null>(null);
  const [exportError, setExportError] = useState<Output | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const generation = useRef(0);

  function clearFiles() {
    generation.current++;
    setFiles([]);
    setExportError(null);
  }

  useEffect(() => () => { generation.current++; }, []);

  async function prepare(kind: "PDF" | "poster", save = false) {
    if (exporting.current) return;
    exporting.current = true;
    setBusy(kind);
    setExportError(null);
    const request = generation.current;
    const prefix = manual.artifactFormat === "private" ? "Private - " : manual.artifactFormat === "summary" ? "Summary - " : "";
    const title = prefix + documentTitles[manual.mode];
    try {
      const blobs = kind === "PDF"
        ? [await (await import("../lib/createPDF")).createPDF(manual)]
        : await (await import("../lib/createPosters")).createPosters(manual, manual.mode);
      if (request !== generation.current) return;
      const result = blobs.map((blob, index) => new File([blob],
        title + (blobs.length > 1 ? " - " + (index + 1) : "") + (kind === "PDF" ? ".pdf" : ".png"),
        { type: kind === "PDF" ? "application/pdf" : "image/png" }));
      if (save) download(result[0]);
      else setFiles(result);
    } catch {
      if (request === generation.current) setExportError(kind);
    } finally {
      exporting.current = false;
      setBusy(null);
    }
  }
  const exportAsImage = async () => {
    const source = artifactRef?.current;
    if (!source || exporting.current) return;
    exporting.current = true;
    setBusy("image");
    setExportError(null);
    const frame = document.createElement("div");
    try {
      // Keep the on-screen scroll position and freeze exactly the approved copy.
      const target = source.cloneNode(true) as HTMLElement;
      target.removeAttribute("data-print-root");
      frame.dataset.exporting = "true";
      frame.inert = true;
      frame.append(target);
      document.body.append(frame);
      const { toPng } = await import("html-to-image");
      await new Promise<number>((resolve) => requestAnimationFrame(resolve));
      await document.fonts.ready;
      if (source !== artifactRef?.current) return;
      const dataUrl = await toPng(target, {
        backgroundColor: getComputedStyle(target).backgroundColor,
        pixelRatio: Math.min(2, Math.sqrt(16_000_000 / (target.offsetWidth * target.offsetHeight))),
      });
      if (source !== artifactRef?.current) return;
      if (!dataUrl.startsWith("data:image/png")) throw new Error("Image too large");
      const link = document.createElement("a");
      link.download = `parichay-${manual.artifactFormat === "private" ? "private" : "included"}-intro-${manual.mode}.png`;
      link.href = dataUrl;
      link.click();
    } catch {
      setExportError("image");
    } finally {
      frame.remove();
      exporting.current = false;
      setBusy(null);
    }
  };

  return { busy, files, exportError, prepare, clearFiles, exportAsImage };
}
