/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { type RefObject, useEffect, useRef, useState } from "react";
import type { ManualViewMode } from "../lib/visibilityPolicy";

export function useArtifactExport(
  artifactRef: RefObject<HTMLElement | null>,
  mode: string,
  sharedUrl: string,
  exportMode: ManualViewMode
) {
  const exporting = useRef(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState(false);
  const [copy, setCopy] = useState<{ text: string; ok: boolean } | null>(null);

  useEffect(() => {
    if (!copy?.ok) return;
    const timer = window.setTimeout(() => setCopy(null), 2500);
    return () => window.clearTimeout(timer);
  }, [copy]);

  const exportAsImage = async () => {
    const source = artifactRef.current;
    if (!source || exporting.current) return;
    exporting.current = true;
    setIsExporting(true);
    setExportError(false);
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
      setExportError(true);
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

  const currentCopy = sharedUrl && copy?.text.endsWith(sharedUrl) ? copy : null;
  return {
    isExporting,
    copied: copy?.ok === true && copy.text === sharedUrl,
    copiedMessage: currentCopy?.ok ? currentCopy.text : "",
    failedCopy: currentCopy && !currentCopy.ok ? currentCopy.text : "",
    exportError,
    exportAsImage,
    printManual: () => window.print(),
    copyLink: () => copyText(sharedUrl),
    copyMessage: copyText,
  };
}
