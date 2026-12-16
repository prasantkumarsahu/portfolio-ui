"use client";

import { Download, ExternalLink, FileText, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { site } from "@/data/site";
import Button from "../ui/Button";

const fileName = `${site.name.replaceAll(" ", "_")}_Resume.pdf`;

/**
 * Resume preview. Opened by any link with [data-resume-open], which still points at the
 * PDF so it works without JS, on middle-click and in a new tab.
 */
export default function ResumeDialog() {
    const dialogRef = useRef<HTMLDialogElement>(null);
    // The PDF only loads when first asked for
    const [src, setSrc] = useState<string>();
    const [fallback, setFallback] = useState(false);

    useEffect(() => {
        const canShowPdf = navigator.pdfViewerEnabled !== false && !matchMedia("(pointer: coarse)").matches;

        const onClick = (event: MouseEvent) => {
            const link = (event.target as Element | null)?.closest<HTMLAnchorElement>("a[data-resume-open]");
            // Leave modified clicks (new tab, new window) to the browser
            if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
            event.preventDefault();

            // Phones: Android Chrome downloads PDFs in frames and iOS shows them cramped,
            // so hand off to the phone's own PDF viewer instead
            if (canShowPdf) setSrc((current) => current ?? `${link.getAttribute("href")}#toolbar=0&navpanes=0&view=FitH`);
            else setFallback(true);
            dialogRef.current?.showModal();
        };

        // Capture phase, so the dialog opens before any other click handler acts on the link
        document.addEventListener("click", onClick, true);
        return () => document.removeEventListener("click", onClick, true);
    }, []);

    const close = () => dialogRef.current?.close();

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="resume-dialog-title"
            // A click on the backdrop (the dialog element itself, outside its content) closes it
            onClick={(event) => event.target === event.currentTarget && close()}
            className="resume-dialog m-auto flex h-[min(92dvh,1100px)] w-[min(94vw,880px)] max-w-none flex-col overflow-hidden rounded-xl border border-line bg-surface p-0 text-ink shadow-[0_32px_80px_-24px_rgb(0_0_0/0.5)] not-open:hidden backdrop:bg-black/60 backdrop:backdrop-blur-sm"
        >
            <header className="flex items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
                <FileText size={18} className="shrink-0 text-muted" aria-hidden="true" />
                <h2 id="resume-dialog-title" className="min-w-0 flex-1 truncate text-sm font-medium">
                    Resume · {site.name}
                </h2>
                <Button href={site.resumeUrl} download={fileName} size="md" className="h-9 px-3" aria-label="Download resume">
                    <Download size={16} />
                    <span className="hidden sm:inline">Download</span>
                </Button>
                <Button
                    href={site.resumeUrl}
                    target="_blank"
                    rel="noopener"
                    size="icon"
                    className="size-9"
                    aria-label="Open resume in a new tab"
                    title="Open in a new tab"
                >
                    <ExternalLink size={16} />
                </Button>
                <Button size="icon" className="size-9" aria-label="Close" title="Close (Esc)" onClick={close}>
                    <X size={18} />
                </Button>
            </header>

            <div className="relative flex-1 bg-subtle">
                {!fallback && <iframe src={src} title={`Resume of ${site.name}`} className="absolute inset-0 size-full border-0" />}
                {fallback && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 p-8 text-center">
                        <span className="flex size-14 items-center justify-center rounded-2xl border border-line bg-surface">
                            <FileText size={26} className="text-accent-ink" strokeWidth={1.5} />
                        </span>
                        <div className="flex flex-col gap-2">
                            <p className="text-lg font-medium">{site.name}</p>
                            <p className="max-w-72 text-sm leading-[1.6] text-muted">
                                {site.role}. The resume opens in your phone’s PDF viewer.
                            </p>
                        </div>
                        <div className="flex flex-wrap justify-center gap-3">
                            <Button href={site.resumeUrl} target="_blank" rel="noopener" variant="primary">
                                Open resume <ExternalLink size={16} />
                            </Button>
                            <Button href={site.resumeUrl} download={fileName}>
                                Download <Download size={16} />
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </dialog>
    );
}
