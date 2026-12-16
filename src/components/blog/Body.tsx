"use client";
import { createElement, useEffect, useState, useId, type ReactNode } from "react";
import { Bookmark, ChevronDown, ListTree, Share2 } from "lucide-react";
import type { JSONContent } from "@tiptap/react";
import { API_URL } from "@/lib/api";
import { type Article, blogApi } from "@/lib/publishing";
import { useAuth } from "../account/AuthProvider";
import "katex/dist/katex.min.css";

export function ReaderTools({ id }: { id: string }) {
    const { ready, account, token, openSignIn } = useAuth();
    const [saved, setSaved] = useState(false),
        [message, show] = useState("");
    useEffect(() => {
        if (!ready) return;
        let active = true;
        async function start() {
            const auth = await token();
            const session = document.cookie.match(/(?:^|; )blog_visit=([a-f0-9-]{36})(?:;|$)/)?.[1] || crypto.randomUUID();
            document.cookie = "blog_visit=" + session + "; Path=/; SameSite=Lax";
            void blogApi("views/" + id + "/" + session, { method: "POST", token: auth }).catch(() => {});
            const items = account ? await blogApi<Article[]>("bookmarks", { token: auth }) : [];
            if (active) setSaved(items.some((p) => p.id === id));
        }
        start().catch(() => show("Could not load bookmarks."));
        return () => {
            active = false;
        };
    }, [ready, account, id, token]);
    return (
        <div className="reader-actions">
            {/* The sticky header already shows progress from md upward. */}
            <div
                aria-hidden="true"
                className="scroll-progress pointer-events-none fixed inset-x-0 top-0 z-50 h-1 bg-accent md:hidden"
            />
            <button
                onClick={async () => {
                    if (!account) return openSignIn("Sign in to bookmark articles.");
                    try {
                        setSaved(
                            await blogApi<boolean>("bookmarks/" + id + "?enabled=" + !saved, {
                                method: "PUT",
                                token: await token(),
                            }),
                        );
                        show("");
                    } catch {
                        show("Bookmark update failed.");
                    }
                }}
            >
                <Bookmark size={16} fill={saved ? "currentColor" : "none"} aria-hidden="true" />
                <span className="max-sm:sr-only">{saved ? "Remove bookmark" : "Bookmark"}</span>
            </button>
            <button
                onClick={async () => {
                    try {
                        if (navigator.share) await navigator.share({ title: document.title, url: location.href });
                        else {
                            await navigator.clipboard.writeText(location.href);
                            show("Link copied");
                        }
                    } catch {
                        show("Share the URL from your address bar.");
                    }
                }}
            >
                <Share2 size={16} aria-hidden="true" />
                <span className="max-sm:sr-only">Share</span>
            </button>
            <span role="status">{message}</span>
        </div>
    );
}

export function Picture({ src, caption, preview }: { src: string; caption: string; preview: boolean }) {
    const { token } = useAuth();
    const [url, setUrl] = useState("");
    const path = API_URL + "/publishing/images/" + encodeURIComponent(src);
    useEffect(() => {
        if (!preview) return;
        let active = true,
            object = "";
        token()
            .then((t) => fetch(path, { headers: { Authorization: "Bearer " + t } }))
            .then((r) => (r.ok ? r.blob() : null))
            .then((blob) => {
                if (active && blob) {
                    object = URL.createObjectURL(blob);
                    setUrl(object);
                }
            })
            .catch(() => {});
        return () => {
            active = false;
            if (object) URL.revokeObjectURL(object);
        };
    }, [path, preview, token]);
    return (
        <figure>
            {(!preview || url) && <img src={preview ? url : path} alt={caption} />}
            <figcaption>{caption}</figcaption>
        </figure>
    );
}

function Technical({ source, language }: { source: string; language: string }) {
    const id = "chart" + useId().replace(/[^a-zA-Z0-9]/g, "");
    const [html, render] = useState(""),
        [status, set] = useState("");
    useEffect(() => {
        let active = true;
        async function format() {
            if (language === "math") {
                const katex = await import("katex");
                return katex.default.renderToString(source, { displayMode: true, trust: false, maxSize: 20 });
            }
            if (language === "mermaid") {
                const [{ default: mermaid }, { default: purify }] = await Promise.all([
                    import("mermaid"),
                    import("dompurify"),
                ]);
                mermaid.initialize({ startOnLoad: false, securityLevel: "strict", htmlLabels: false });
                const { svg } = await mermaid.render(id, source);
                return purify.sanitize(svg, {
                    USE_PROFILES: { svg: true, svgFilters: true },
                    FORBID_TAGS: ["foreignObject", "image", "a", "style"],
                });
            }
            const { codeToHtml, bundledLanguages } = await import("shiki");
            return codeToHtml(source, {
                lang: Object.hasOwn(bundledLanguages, language) ? language : "text",
                theme: "github-dark",
            });
        }
        render("");
        format()
            .then((v) => {
                if (active) render(v);
            })
            .catch(() => {
                if (active) set("Unable to render. Showing source.");
            });
        return () => {
            active = false;
        };
    }, [source, language, id]);
    return (
        <div className="overflow-x-auto">
            <div className="tools">
                <button
                    onClick={() =>
                        navigator.clipboard.writeText(source).then(
                            () => set("Copied"),
                            () => set("Copy failed"),
                        )
                    }
                >
                    Copy {language}
                </button>
                {status}
            </div>
            {html ? <div dangerouslySetInnerHTML={{ __html: html }} /> : <pre>{source}</pre>}
        </div>
    );
}

const tags: Record<string, string> = {
    paragraph: "p",
    bulletList: "ul",
    orderedList: "ol",
    listItem: "li",
    blockquote: "blockquote",
    tableRow: "tr",
    tableHeader: "th",
    tableCell: "td",
    bold: "strong",
    italic: "em",
    underline: "u",
    strike: "s",
    code: "code",
};
function plain(n: JSONContent): string {
    return n.text || n.content?.map(plain).join("") || "";
}
export function Body({ doc, preview = false }: { doc: JSONContent; preview?: boolean }) {
    const toc =
        doc.content?.flatMap((n, i) => {
            const title = n.type === "heading" ? plain(n).trim() : "";
            return title ? [{ id: "section-" + i, title }] : [];
        }) ?? [];
    function node(n: JSONContent, i: number): ReactNode {
        const a = n.attrs || {},
            type = n.type || "",
            kids = n.content?.map(node);
        if (type === "text") {
            let value: ReactNode = n.text;
            for (const m of n.marks || []) {
                const link = m.attrs?.href;
                if (m.type === "link" && typeof link === "string" && /^https?:\/\//i.test(link))
                    value = (
                        <a href={link} rel="nofollow noreferrer">
                            {value}
                        </a>
                    );
                else if (Object.hasOwn(tags, m.type)) value = createElement(tags[m.type], {}, value);
            }
            return <span key={i}>{value}</span>;
        }
        if (type === "image") return <Picture key={i} src={String(a.src)} caption={String(a.alt || "")} preview={preview} />;
        if (type === "heading")
            return createElement("h" + ([2, 3, 4].includes(a.level) ? a.level : 2), { key: i, id: "section-" + i }, kids);
        if (type === "codeBlock") return <Technical key={i} source={plain(n)} language={String(a.language || "text")} />;
        if (type === "horizontalRule") return <hr key={i} />;
        if (type === "hardBreak") return <br key={i} />;
        if (type === "table")
            return (
                <div className="overflow-auto" key={i}>
                    <table>
                        <tbody>{kids}</tbody>
                    </table>
                </div>
            );
        if (type === "fold")
            return (
                <details key={i}>
                    <summary>{String(a.label)}</summary>
                    {kids}
                </details>
            );
        if (type === "callout") return <aside key={i}>{kids}</aside>;
        return createElement(Object.hasOwn(tags, type) ? tags[type] : "div", { key: i }, kids);
    }
    return (
        <>
            {toc.length > 0 && (
                <nav aria-label="Article sections" className="article-index">
                    <details open={toc.length <= 6}>
                        <summary>
                            <ListTree size={18} className="text-accent-ink" aria-hidden="true" />
                            On this page
                            <span className="ml-auto text-xs font-normal text-muted">
                                {toc.length} {toc.length === 1 ? "section" : "sections"}
                            </span>
                            <ChevronDown size={16} className="index-chevron" aria-hidden="true" />
                        </summary>
                        <ol className={toc.length > 2 ? "sm:grid-cols-2" : ""}>
                            {toc.map(({ id, title }, index) => (
                                <li key={id}>
                                    <a href={"#" + id}>
                                        <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                                        {title}
                                    </a>
                                </li>
                            ))}
                        </ol>
                    </details>
                </nav>
            )}
            <article id="reading" className="prose-post min-w-0">
                {doc.content?.map(node)}
            </article>
        </>
    );
}
