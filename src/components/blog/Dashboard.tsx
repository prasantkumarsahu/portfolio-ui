"use client";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
    ArrowLeft,
    ArrowUpRight,
    ChartNoAxesColumn,
    FilePenLine,
    FileText,
    Import,
    LoaderCircle,
    PenLine,
    Plus,
    Search,
    ShieldCheck,
    Users,
} from "lucide-react";
import { useAuth } from "../account/AuthProvider";
import { blogApi, href, type Workspace, type Draft } from "@/lib/publishing";
import WriterAccess from "./WriterAccess";
import "./writers.css";

function Loading() {
    return (
        <p role="status" className="flex items-center gap-2 text-sm text-muted py-12">
            <LoaderCircle className="motion-safe:animate-spin" size={18} />
            Loading workspace…
        </p>
    );
}
const Editor = dynamic(() => import("./Editor"), { ssr: false, loading: Loading });
const Stats = dynamic(() => import("./Stats"), { ssr: false, loading: Loading });
const empty = { title: "", description: "", tags: [], body: { type: "doc", content: [{ type: "paragraph" }] } };
const tabs = { Articles: FileText, Analytics: ChartNoAxesColumn, Authors: Users, Moderation: ShieldCheck };
const accessRoles = ["none", "pending", "revoked", "rejected"] as const;

export default function Dashboard() {
    const { ready, account, openSignIn } = useAuth();
    return (
        <section className="writer-space mx-auto max-w-5xl px-5 sm:px-8 py-8 sm:py-10 wrap-anywhere">
            <Link href="/blogs" className="mb-7 inline-flex items-center gap-2 text-sm text-muted hover:text-accent-ink">
                <ArrowLeft size={15} /> Back to Blogs
            </Link>
            {!ready ? (
                <Loading />
            ) : account ? (
                <WorkspaceView key={account.id} />
            ) : (
                <WriterAccess role="guest" onAction={() => openSignIn("Sign in to access your writer dashboard.")} />
            )}
        </section>
    );
}

function WorkspaceView() {
    const { token } = useAuth();
    const [w, set] = useState<Workspace>(),
        [editing, edit] = useState<Draft>(),
        [tab, select] = useState("Articles"),
        [error, show] = useState(""),
        [busy, lock] = useState(false);
    const [filter, filterBy] = useState("All"),
        [query, search] = useState(""),
        [notice, notify] = useState("");
    const refresh = useCallback(async () => {
        show("");
        try {
            set(await blogApi<Workspace>("workspace", { token: await token() }));
            return true;
        } catch (e) {
            show((e as Error).message);
            return false;
        }
    }, [token]);
    useEffect(() => {
        void refresh();
    }, [refresh]);
    function reset() {
        search("");
        filterBy("All");
    }
    async function action(path: string, data?: unknown) {
        lock(true);
        show("");
        notify("");
        try {
            if (path === "check") {
                if (await refresh()) notify("Status updated.");
                return;
            }
            const t = await token();
            if (path === "import") {
                const r = await fetch("/dashboard/import", { method: "POST", headers: { Authorization: "Bearer " + t } });
                if (!r.ok) throw Error("Could not import the draft.");
                data = await r.json();
                path = "draft";
            }
            const result = await blogApi<Draft>(path, {
                token: t,
                method: "POST",
                body: data ? JSON.stringify(data) : undefined,
            });
            if (path === "draft") {
                reset();
                select("Articles");
                edit(result);
            } else if (await refresh())
                notify(
                    path === "apply"
                        ? "Request sent."
                        : path.endsWith("/unpublish")
                          ? "Article unpublished. Your draft is still available."
                          : "Changes saved.",
                );
        } catch (e) {
            show((e as Error).message);
        } finally {
            lock(false);
        }
    }
    const feedback = error ? (
        <div role="alert" className="flex flex-wrap items-center gap-3 text-sm py-3">
            {error}
            <button className="writer-btn" onClick={() => refresh()}>
                Reload workspace
            </button>
        </div>
    ) : notice ? (
        <p role="status" className="py-3 text-sm text-accent-ink">
            {notice}
        </p>
    ) : null;
    if (!w) return feedback || <Loading />;
    if (editing)
        return (
            <Editor
                key={editing.id}
                initial={editing}
                close={() => {
                    edit(undefined);
                    set(undefined);
                    reset();
                    void refresh();
                }}
            />
        );
    const admin = w.role === "admin";
    const access = accessRoles.find((r) => r === w.role);
    if (access)
        return (
            <>
                {feedback}
                <WriterAccess
                    role={access}
                    busy={busy}
                    onAction={() => action(["none", "rejected"].includes(access) ? "apply" : "check")}
                />
            </>
        );
    const pending = w.requests.filter((r) => r.status === "pending").length;
    const groups = [
        { name: "All", posts: w.posts },
        { name: "Drafts", posts: w.posts.filter((p) => p.state === "draft") },
        { name: "Published", posts: w.posts.filter((p) => p.state === "published") },
        { name: "Private edits", posts: w.posts.filter((p) => p.state === "published" && p.changed) },
        { name: "Removed", posts: w.posts.filter((p) => p.state === "removed") },
    ];
    const visible = (groups.find((g) => g.name === filter)?.posts ?? w.posts).filter((p) =>
        [p.title || "Untitled", ...p.tags].join(" ").toLowerCase().includes(query.trim().toLowerCase()),
    );
    return (
        <>
            <header className="flex flex-wrap items-center justify-between gap-5">
                <div>
                    <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">Writer dashboard</h1>
                    <p className="mt-2 text-sm text-muted">
                        Publishing to{" "}
                        <Link className="text-accent-ink" href={admin ? "/blogs" : "/community"}>
                            {admin ? "Prasant’s posts" : "Community"} ↗
                        </Link>
                    </p>
                </div>
                <button className="writer-btn primary" disabled={busy} onClick={() => action("draft", empty)}>
                    <Plus size={18} />
                    New article
                </button>
            </header>
            <nav aria-label="Writer dashboard" className="blog-feeds mt-6 flex-wrap">
                {Object.entries(tabs)
                    .filter(([name]) => admin || ["Articles", "Analytics"].includes(name))
                    .map(([name, Icon]) => (
                        <button
                            key={name}
                            aria-pressed={tab === name}
                            onClick={() => {
                                select(name);
                                notify("");
                            }}
                        >
                            <Icon size={16} />
                            {name}
                            {name === "Authors" && pending > 0 && <span className="writer-count">{pending}</span>}
                        </button>
                    ))}
            </nav>
            {feedback}
            <div className="mt-7">
                {tab === "Articles" && (
                    <>
                        <div className="flex flex-wrap gap-4 items-center justify-between">
                            <div role="group" aria-label="Article status" className="flex flex-wrap gap-1">
                                {groups.map((g) =>
                                    g.posts.length ||
                                    g.name === filter ||
                                    ["All", "Drafts", "Published"].includes(g.name) ? (
                                        <button
                                            className="writer-filter"
                                            key={g.name}
                                            aria-pressed={filter === g.name}
                                            onClick={() => filterBy(g.name)}
                                        >
                                            {g.name}
                                            <span>{g.posts.length}</span>
                                        </button>
                                    ) : null,
                                )}
                            </div>
                            {!!w.posts.length && (
                                <label className="writer-search">
                                    <Search size={16} />
                                    <input
                                        type="search"
                                        aria-label="Search your articles"
                                        placeholder="Search titles or tags"
                                        value={query}
                                        onChange={(e) => search(e.target.value)}
                                    />
                                </label>
                            )}
                        </div>
                        <div className="writer-list mt-5">
                            {visible.map((p) => {
                                const published = p.state === "published";
                                return (
                                    <article className="writer-row" key={p.id}>
                                        <div className="grid gap-2 min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap text-xs text-muted">
                                                <span className="writer-badge" data-state={p.state}>
                                                    {p.state === "draft" && p.published ? "Unpublished" : p.state}
                                                </span>
                                                {published && p.changed && (
                                                    <span className="text-accent-ink">Private edits</span>
                                                )}
                                                <span>
                                                    {p.words} {p.words === 1 ? "word" : "words"}
                                                </span>
                                            </div>
                                            <h2 className="text-lg font-medium tracking-tight">
                                                <button
                                                    className="text-left hover:text-accent-ink cursor-pointer"
                                                    onClick={() => edit(p)}
                                                >
                                                    {p.title || "Untitled"}
                                                </button>
                                            </h2>
                                            {p.state === "removed" ? (
                                                <p className="text-xs text-muted">Only an admin can restore this article.</p>
                                            ) : (
                                                p.tags.length > 0 && (
                                                    <p className="text-xs text-muted">{p.tags.join("  ·  ")}</p>
                                                )
                                            )}
                                        </div>
                                        <div className="writer-actions">
                                            <button className="writer-btn" onClick={() => edit(p)}>
                                                <PenLine size={14} />
                                                {published && !p.changed ? "Edit" : "Edit draft"}
                                            </button>
                                            {published && (
                                                <>
                                                    <Link className="writer-link" href={href(p)}>
                                                        Read live <ArrowUpRight size={14} />
                                                    </Link>
                                                    <button
                                                        className="writer-link"
                                                        disabled={busy}
                                                        onClick={() => {
                                                            if (
                                                                confirm(
                                                                    "Unpublish this article? Readers will lose access until you publish it again.",
                                                                )
                                                            )
                                                                void action("state/" + p.id + "/unpublish");
                                                        }}
                                                    >
                                                        Unpublish
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </article>
                                );
                            })}
                            {!visible.length && (
                                <div className="writer-empty">
                                    <FilePenLine size={24} />
                                    <h2>{w.posts.length ? "No matching articles" : "Write your first article"}</h2>
                                    {w.posts.length ? (
                                        <button className="writer-link" onClick={reset}>
                                            Clear search and filters
                                        </button>
                                    ) : (
                                        <p>
                                            Choose New article to start a private draft. Only you can see it until you
                                            publish.
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                        {admin && w.posts.length === 0 && (
                            <button className="writer-link mt-5" disabled={busy} onClick={() => action("import")}>
                                <Import size={15} />
                                Import original Markdown draft
                            </button>
                        )}
                    </>
                )}
                {tab === "Analytics" && <Stats workspace={w} />}
                {tab === "Authors" && admin && (
                    <section className="writer-list">
                        {w.requests.length ? (
                            [...w.requests]
                                .sort((a, b) => Number(b.status === "pending") - Number(a.status === "pending"))
                                .map((r) => (
                                    <div className="writer-row" key={r.id}>
                                        <div className="flex flex-wrap gap-3 items-center">
                                            <strong>{r.name}</strong>
                                            <span data-state={r.status} className="writer-badge">
                                                {r.status}
                                            </span>
                                        </div>
                                        <div className="writer-actions">
                                            {(r.status === "pending"
                                                ? ["approved", "rejected"]
                                                : r.status === "approved"
                                                  ? ["revoked"]
                                                  : r.status === "revoked"
                                                    ? ["approved"]
                                                    : []
                                            ).map((s) => (
                                                <button
                                                    key={s}
                                                    disabled={busy}
                                                    className={s === "approved" ? "writer-btn primary" : "writer-btn"}
                                                    onClick={() => {
                                                        if (
                                                            s !== "revoked" ||
                                                            confirm(
                                                                "Revoke writing access for " +
                                                                    r.name +
                                                                    "? Published articles will stay live.",
                                                            )
                                                        )
                                                            void action("writers/" + r.id + "/" + s);
                                                    }}
                                                >
                                                    {
                                                        {
                                                            approved: "Approve",
                                                            rejected: "Reject",
                                                            revoked: "Revoke access",
                                                        }[s]
                                                    }
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                ))
                        ) : (
                            <p className="writer-empty">No author requests yet.</p>
                        )}
                    </section>
                )}
                {tab === "Moderation" && admin && (
                    <section className="writer-list">
                        {w.moderation.length ? (
                            w.moderation.map((p) => (
                                <div key={p.id} className="writer-row">
                                    <div className="grid gap-1">
                                        <h2 className="font-medium">
                                            {p.state === "published" ? (
                                                <Link className="hover:text-accent-ink" href={href(p)}>
                                                    {p.title} ↗
                                                </Link>
                                            ) : (
                                                p.title
                                            )}
                                        </h2>
                                        <p className="text-sm text-muted">
                                            {p.author} · {p.state}
                                        </p>
                                    </div>
                                    <button
                                        className="writer-btn"
                                        disabled={busy}
                                        onClick={() => {
                                            if (
                                                confirm(
                                                    (p.state === "removed" ? "Restore public access to" : "Take down") +
                                                        " “" +
                                                        p.title +
                                                        "”?",
                                                )
                                            )
                                                void action(
                                                    "state/" + p.id + (p.state === "removed" ? "/restore" : "/remove"),
                                                );
                                        }}
                                    >
                                        {p.state === "removed" ? "Restore" : "Take down"}
                                    </button>
                                </div>
                            ))
                        ) : (
                            <p className="writer-empty">No articles to moderate.</p>
                        )}
                    </section>
                )}
            </div>
        </>
    );
}
