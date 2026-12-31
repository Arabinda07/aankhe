/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { type RefObject, useEffect, useRef, useState } from "react";
import type { ManualViewMode } from "../lib/visibilityPolicy";
import type { ComposedManual, ModeId } from "../lib/schemaTypes";
import { canNativeShare, sharePayload } from "../lib/shareActions";

export function useArtifactExport(
  artifactRef: RefObject<HTMLElement | null>,
  mode: ModeId,
  sharedUrl: string,
  exportMode: ManualViewMode,
  manual: ComposedManual
) {
  const exporting = useRef(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<"image" | "PDF" | null>(null);
  const [savingPDF, setSavingPDF] = useState(false);
  const [copy, setCopy] = useState<{ text: string; ok: boolean } | null>(null);

  useEffect(() => {
    if (!copy?.ok) return;
    const timer = window.setTimeout(() => setCopy(null), 2500);
    return () => window.clearTimeout(timer);
  }, [copy]);

  const exportAsPDF = async () => {
    const source = artifactRef.current;
    if (!source || exporting.current) return;
    exporting.current = true;
    setSavingPDF(true);
    setExportError(null);
    try {
      const { createPDF } = await import("../lib/createPDF");
      const blob = await createPDF(manual);
      if (source !== artifactRef.current) return;
      const link = document.createElement("a");
      link.download = `parichay-${manual.artifactFormat}-intro-${mode}.pdf`;
      const url = URL.createObjectURL(blob);
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
      link.href = url;
      link.click();
    } catch {
      setExportError("PDF");
    } finally {
      exporting.current = false;
      setSavingPDF(false);
    }
  };

  const exportAsImage = async () => {
    const source = artifactRef.current;
    if (!source || exporting.current) return;
    exporting.current = true;
    setIsExporting(true);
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
      if (source !== artifactRef.current) return;
      const dataUrl = await toPng(target, {
        backgroundColor: getComputedStyle(target).backgroundColor,
        pixelRatio: Math.min(2, Math.sqrt(16_000_000 / (target.offsetWidth * target.offsetHeight))),
      });
      if (source !== artifactRef.current) return;
      if (!dataUrl.startsWith("data:image/png")) throw new Error("Image too large");
      const link = document.createElement("a");
      link.download = `parichay-${exportMode}-intro-${mode}.png`;
      link.href = dataUrl;
      link.click();
    } catch {
      setExportError("image");
    } finally {
      frame.remove();
      exporting.current = false;
      setIsExporting(false);
    }
  };

  const copyText = async (text: string) => {
    if (!sharedUrl) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopy({ text, ok: true });
    } catch {
      setCopy({ text, ok: false });
    }
  };

  const nativeShare = async () => {
    if (!sharedUrl || !canNativeShare()) return false;
    const payload = sharePayload(mode, sharedUrl);
    try {
      await navigator.share({ text: payload.combined });
      return true;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return false;
      return false;
    }
  };

  const currentCopy = sharedUrl && copy?.text.endsWith(sharedUrl) ? copy : null;
  return {
    isExporting,
    savingPDF,
    exportAsPDF,
    copied: copy?.ok === true && copy.text === sharedUrl,
    copiedMessage: currentCopy?.ok ? currentCopy.text : "",
    failedCopy: currentCopy && !currentCopy.ok ? currentCopy.text : "",
    exportError,
    exportAsImage,
    printManual: () => window.print(),
    copyLink: () => copyText(sharedUrl),
    copyMessage: copyText,
    nativeShare,
    canNativeShare: canNativeShare(),
  };
}
