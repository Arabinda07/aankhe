import { type RefObject, useEffect, useRef, useState } from "react";
import { FileImage } from "@phosphor-icons/react/dist/csr/FileImage";
import { FilePdf } from "@phosphor-icons/react/dist/csr/FilePdf";
import { ShareNetwork } from "@phosphor-icons/react/dist/csr/ShareNetwork";
import { download, useArtifactExport } from "../../hooks/useArtifactExport";
import type { ComposedManual } from "../../lib/schemaTypes";
import { sharedText } from "../../lib/shareActions";
import { SoftButton } from "../SoftButton";
import { BottomSheet } from "../primitives/BottomSheet";
import { ShareControls } from "./ShareControls";

interface Props {
  manual: ComposedManual;
  paper?: RefObject<HTMLDivElement | null>;
  sharedUrl?: string;
}

function Poster({ file, page }: { file: File; page: number }) {
  const image = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const url = URL.createObjectURL(file);
    image.current!.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return <img ref={image} alt={"Poster preview, page " + page} width={1080} height={1350}
    className="mx-auto max-h-[48dvh] w-auto border border-parichay-border" />;
}

export function ExportControls({ manual, paper, sharedUrl }: Props) {
  const privateCopy = manual.artifactFormat === "private";
  const canShare = !privateCopy && sharedUrl !== undefined;
  const { busy, files, exportError, prepare, clearFiles, exportAsImage } = useArtifactExport(manual, paper);
  const [sheet, setSheet] = useState<"poster" | "share" | null>(null);
  const [page, setPage] = useState(0);
  const [copy, setCopy] = useState<{ text: string; ok: boolean }>();
  const [shareFailed, setShareFailed] = useState(false);
  const trigger = useRef<HTMLElement | null>(null);
  const actions = useRef<HTMLDivElement>(null);
  const [pinned, setPinned] = useState(false);
  const file = files[page];
  const poster = file?.type === "image/png";
  const text = canShare && sheet === "share" ? sharedText(manual) : "";

  useEffect(() => {
    if (!paper) return;
    const observer = new IntersectionObserver(([entry]) => setPinned(entry.boundingClientRect.bottom < 0));
    observer.observe(actions.current!);
    return () => observer.disconnect();
  }, [paper]);

  useEffect(() => {
    if (!copy?.ok) return;
    const timer = window.setTimeout(() => setCopy(undefined), 2500);
    return () => window.clearTimeout(timer);
  }, [copy]);

  async function copyText(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopy({ text: value, ok: true });
    } catch {
      setCopy({ text: value, ok: false });
    }
  }

  async function shareFiles() {
    if (!canShare || !files.length) return;
    setShareFailed(false);
    try {
      await navigator.share({ files });
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) setShareFailed(true);
    }
  }

  function openSheet(kind: "poster" | "share", button: HTMLElement) {
    trigger.current = button;
    clearFiles();
    setPage(0);
    setCopy(undefined);
    setShareFailed(false);
    setSheet(kind);
    if (kind === "poster") void prepare("poster");
  }

  const feedback = exportError ? (
    <p className="type-caption text-parichay-danger" role="alert">Couldn’t save the {exportError}. Try again or use Print.</p>
  ) : <span role="status" className="type-caption">{busy && "Preparing " + busy + "…"}</span>;

  function buttons(compact: boolean) {
    return (
      <>
        <SoftButton disabled={!!busy} onClick={() => prepare("PDF", true)}
          className="justify-center rounded-md bg-accent px-4 text-on-accent hover:bg-accent-hover hover:text-on-accent disabled:text-on-accent disabled:opacity-70">
          <FilePdf size={20} aria-hidden="true" />
          {compact ? "PDF" : privateCopy ? "Download private PDF" : "Download PDF"}
        </SoftButton>
        <SoftButton variant="secondary" disabled={!!busy} onClick={event => openSheet("poster", event.currentTarget)}>
          <FileImage size={20} aria-hidden="true" />
          {compact ? "Poster" : privateCopy ? "Save private poster" : "Save poster"}
        </SoftButton>
        {canShare && <SoftButton variant="secondary" disabled={!!busy} onClick={event => openSheet("share", event.currentTarget)}>
          <ShareNetwork size={20} aria-hidden="true" />Share
        </SoftButton>}
      </>
    );
  }

  return (
    <>
      <div ref={actions} className="document-actions">
        {buttons(false)}
      </div>
      {pinned && <div className="document-dock">{privateCopy && <span className="type-caption text-parichay-private">Private</span>}{buttons(true)}</div>}
      <div className="letter-tools">
        {paper && <SoftButton size="sm" variant="ghost" disabled={!!busy} onClick={exportAsImage}>
          {privateCopy ? "Save private full-length image" : "Save full-length image"}
        </SoftButton>}
        <SoftButton size="sm" variant="ghost" onClick={() => window.print()}>{privateCopy ? "Print private copy" : "Print"}</SoftButton>
        {!sheet && feedback}
      </div>
      <BottomSheet open={!!sheet} onOpenChange={open => {
        if (!open) { setSheet(null); clearFiles(); }
      }} restoreFocus={() => trigger.current?.focus()}
        title={sheet === "share" ? "Share your introduction" : privateCopy ? "Private poster" : "Save poster"}
        description={privateCopy ? "This file can include private answers." : "Only included answers appear in this copy."}>
        <div className="space-y-3">
          {sheet === "share" && canShare && !file && (
            <>
              <p className="type-caption text-parichay-muted">Only included answers will be shared.</p>
              <div className="flex flex-wrap gap-x-5">
                <SoftButton disabled={!!busy} onClick={() => prepare("PDF")}>PDF document</SoftButton>
                <SoftButton disabled={!!busy} onClick={() => prepare("poster")}>Poster image</SoftButton>
                <SoftButton disabled={!!busy} onClick={() => copyText(text)}>
                  {copy?.ok && copy.text === text ? "Text copied" : "Copy text"}
                </SoftButton>
              </div>
              {sharedUrl ? (
                <>
                  <p className="type-caption text-parichay-muted">
                    Anyone with the link can read this copy. Later edits won’t change it.
                    {sharedUrl.length > 300 && " This link is long because it contains your answers. A file is easier to send."}
                  </p>
                  <SoftButton variant="secondary" onClick={() => copyText(sharedUrl)}>
                    {copy?.ok && copy.text === sharedUrl ? "Link copied" : "Copy link"}
                  </SoftButton>
                  <ShareControls mode={manual.mode} sharedUrl={sharedUrl}
                    copiedMessage={copy?.ok ? copy.text : ""} onCopyMessage={copyText} />
                </>
              ) : <p className="type-caption">This introduction is too long for a link. Send a file or copy the text.</p>}
              <span className="sr-only" role="status">{copy?.ok && "Copied to clipboard"}</span>
              {copy && !copy.ok && (
                <label className="type-caption block text-parichay-danger">
                  <span role="alert">Copy failed. Select the text below and copy it manually.</span>
                  <textarea autoFocus readOnly value={copy.text} rows={4} onFocus={event => event.target.select()}
                    className="block w-full rounded-sm border border-parichay-border p-2 text-parichay-text" />
                </label>
              )}
            </>
          )}
          {file && (
            <>
              {privateCopy && <p className="type-caption text-parichay-private">This poster can include private answers. Keep it on your device.</p>}
              {poster ? <Poster file={file} page={page + 1} /> : <p>{file.name}</p>}
              {files.length > 1 && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <SoftButton disabled={!page} onClick={() => setPage(page - 1)}>Previous page</SoftButton>
                  <span role="status">{page + 1} of {files.length}</span>
                  <SoftButton disabled={page === files.length - 1} onClick={() => setPage(page + 1)}>Next page</SoftButton>
                </div>
              )}
              <div className="flex flex-wrap gap-x-5">
                {canShare && navigator.canShare?.({ files }) && (
                  <SoftButton onClick={shareFiles}>{poster ? "Share poster" : "Share PDF"}</SoftButton>
                )}
                <SoftButton onClick={() => download(file)}>{poster ? "Download poster" : "Download PDF"}</SoftButton>
                {sheet === "share" && <SoftButton variant="secondary" onClick={() => {
                  clearFiles(); setPage(0); setShareFailed(false);
                }}>Other options</SoftButton>}
              </div>
              {files.length > 1 && <p className="type-caption">Download each page separately.</p>}
              {shareFailed && <p role="alert">Couldn’t share this file. Download it instead.</p>}
            </>
          )}
          {sheet && feedback}
          {sheet === "poster" && exportError && <SoftButton onClick={() => prepare("poster")}>Try again</SoftButton>}
        </div>
      </BottomSheet>
    </>
  );
}
