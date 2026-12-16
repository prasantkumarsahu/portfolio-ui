"use client";
import Link from "next/link";
import { useEffect, useState, useRef, useId } from "react";
import { ArrowUpRight, Check, SlidersHorizontal, ChevronDown, Search, Bookmark } from "lucide-react";
import { sectionPath, type Article, href, list, minutes, blogApi } from "@/lib/publishing";
import { formatDate } from "@/lib/posts";
import { useAuth } from "../account/AuthProvider";

export function Cards({ posts }: { posts: Article[] }) {
    return (
        <div className="divide-y divide-line">
            {posts.map((p) => (
                <article key={p.id} className="group relative py-7 sm:py-8">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
                        <Link
                            className="relative z-10 font-medium text-ink hover:text-accent-ink"
                            href={"/author/" + p.owner}
                        >
                            {p.author}
                        </Link>
                        <span aria-hidden="true">·</span>
                        <time dateTime={p.published}>{formatDate(new Date(p.published))}</time> · {minutes(p)} min read
                    </div>
                    <h2 className="mt-3 text-[1.375rem] sm:text-[1.625rem] leading-tight tracking-tight font-semibold">
                        <Link
                            className="flex items-start justify-between gap-4 after:absolute after:inset-0 group-hover:text-accent-ink focus-visible:text-accent-ink"
                            href={href(p)}
                        >
                            {p.title}
                            <ArrowUpRight
                                aria-hidden="true"
                                className="mt-1 shrink-0 text-muted group-hover:text-accent-ink motion-safe:transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                size={21}
                            />
                        </Link>
                    </h2>
                    {p.description && <p className="mt-2 max-w-[68ch] leading-relaxed text-muted">{p.description}</p>}
                    {!!p.tags.length && (
                        <div className="mt-4 flex flex-wrap gap-2">
                            {p.tags.map((t) => (
                                <Link
                                    key={t}
                                    className="relative z-10 rounded-md px-2.5 py-1 bg-subtle text-xs font-medium text-muted hover:text-accent-ink"
                                    href={sectionPath(p.section) + "?tag=" + encodeURIComponent(t)}
                                >
                                    {t}
                                </Link>
                            ))}
                        </div>
                    )}
                </article>
            ))}
        </div>
    );
}

export default function Library({
    initial,
    filter,
    tag,
    section,
}: {
    initial: Article[];
    filter: string;
    tag: string;
    section?: Article["section"];
}) {
    const { account, token } = useAuth();
    const [q, setQ] = useState(""),
        [selected, select] = useState(tag),
        [saved, setSaved] = useState(false);
    const [posts, setPosts] = useState(initial),
        [loading, setLoading] = useState(false),
        [error, setError] = useState(false),
        [attempt, retry] = useState(0);
    const bookmarks = !!account && saved;
    const query = q.trim();
    useEffect(() => {
        let active = true;
        setError(false);
        if (!query && !bookmarks) {
            setPosts(initial);
            setLoading(false);
            return;
        }
        setLoading(true);
        const timer = setTimeout(
            async () => {
                try {
                    const data = bookmarks
                        ? await blogApi<Article[]>("bookmarks", { token: await token() })
                        : await list(filter + "&q=" + encodeURIComponent(query));
                    if (active) setPosts(data);
                } catch {
                    if (active) setError(true);
                } finally {
                    if (active) setLoading(false);
                }
            },
            bookmarks ? 0 : 220,
        );
        return () => {
            active = false;
            clearTimeout(timer);
        };
    }, [query, initial, filter, bookmarks, account, token, attempt]);
    const topics = [...new Set([...initial.flatMap((p) => p.tags), selected])].filter(Boolean).sort();
    const results = bookmarks ? posts : posts.filter((p) => !selected || p.tags.includes(selected));
    const filtered = !!(query || selected);
    function reset() {
        setQ("");
        select("");
        setSaved(false);
    }
    return (
        <>
            {section && (
                <nav aria-label="Blog feeds" className="blog-feeds mt-7">
                    <Link href="/blogs" onClick={reset} aria-current={!bookmarks && section === "blog" ? "page" : undefined}>
                        Prasant’s posts
                    </Link>
                    <Link
                        href="/community"
                        onClick={reset}
                        aria-current={!bookmarks && section === "community" ? "page" : undefined}
                    >
                        Community
                    </Link>
                    {account && (
                        <button
                            aria-pressed={bookmarks}
                            onClick={() => {
                                reset();
                                setSaved(!bookmarks);
                            }}
                        >
                            <Bookmark size={15} aria-hidden="true" />
                            Saved
                        </button>
                    )}
                </nav>
            )}
            {!bookmarks && (
                <div className="mt-6 flex gap-3">
                    <label className="flex flex-1 items-center gap-2.5 min-w-0 border border-line rounded-xl px-3.5 text-muted bg-surface focus-within:border-accent">
                        <Search size={17} className="shrink-0" aria-hidden="true" />
                        <input
                            className="min-w-0 w-full py-3 text-sm text-ink placeholder:text-muted outline-none"
                            type="search"
                            maxLength={150}
                            aria-label="Search articles"
                            placeholder="Search articles"
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                        />
                    </label>
                    {topics.length > 0 && <TopicPicker topics={topics} value={selected} choose={select} />}
                </div>
            )}
            <div role="status" className="text-sm text-muted">
                {error ? (
                    <p className="py-6">
                        Couldn’t load articles.{" "}
                        <button className="cursor-pointer text-accent-ink" onClick={() => retry(attempt + 1)}>
                            Try again
                        </button>
                    </p>
                ) : loading ? (
                    <p className="py-6">Loading articles…</p>
                ) : filtered ? (
                    <div className="mt-5 flex justify-between gap-3">
                        <span>
                            {results.length
                                ? results.length + (results.length === 1 ? " article" : " articles")
                                : "No matching articles."}
                        </span>
                        <button className="cursor-pointer text-accent-ink" onClick={reset}>
                            Clear filters
                        </button>
                    </div>
                ) : !results.length ? (
                    <p className="py-10">
                        {bookmarks
                            ? "No saved articles yet. Use Bookmark on any article to save it here."
                            : "No articles published yet."}
                    </p>
                ) : bookmarks ? (
                    <p className="mt-5">Saved articles from both feeds</p>
                ) : null}
            </div>
            {!error && !loading && !!results.length && <Cards posts={results} />}
        </>
    );
}

function TopicPicker({ topics, value, choose }: { topics: string[]; value: string; choose: (value: string) => void }) {
    const [open, setOpen] = useState(false);
    const root = useRef<HTMLDivElement>(null);
    const trigger = useRef<HTMLButtonElement>(null);
    const id = useId();
    const items = ["", ...topics];
    useEffect(() => {
        if (!open) return;
        function dismiss(event: PointerEvent) {
            if (!root.current?.contains(event.target as Node)) setOpen(false);
        }
        document.addEventListener("pointerdown", dismiss);
        root.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]')?.focus({ preventScroll: true });
        return () => document.removeEventListener("pointerdown", dismiss);
    }, [open]);
    function close() {
        setOpen(false);
        trigger.current?.focus({ preventScroll: true });
    }
    return (
        <div
            className="relative max-w-[46%] text-sm"
            ref={root}
            onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
            }}
            onKeyDown={(e) => {
                if (e.key === "Escape" && open) {
                    e.preventDefault();
                    close();
                }
                if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
                e.preventDefault();
                if (!open) {
                    setOpen(true);
                    return;
                }
                const options = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="option"]'));
                const i = options.indexOf(document.activeElement as HTMLButtonElement);
                const next =
                    e.key === "Home"
                        ? 0
                        : e.key === "End"
                          ? options.length - 1
                          : (i + (e.key === "ArrowDown" ? 1 : -1) + options.length) % options.length;
                options[next]?.focus();
            }}
        >
            <button
                type="button"
                ref={trigger}
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-controls={open ? id : undefined}
                className="group flex items-center justify-between gap-2.5 h-full max-w-full rounded-xl px-3.5 cursor-pointer border border-line bg-surface font-medium transition-colors hover:border-muted aria-expanded:border-accent aria-expanded:ring-2 aria-expanded:ring-accent/15"
                onClick={() => setOpen(!open)}
            >
                <SlidersHorizontal size={16} aria-hidden="true" className="hidden sm:block shrink-0 text-muted" />
                <span className={value ? "truncate text-accent-ink" : "truncate"}>{value || "All topics"}</span>
                <ChevronDown
                    size={16}
                    aria-hidden="true"
                    className="shrink-0 text-muted transition-transform group-aria-expanded:rotate-180"
                />
            </button>
            {open && (
                <div
                    id={id}
                    role="listbox"
                    aria-label="Filter by topic"
                    className="absolute z-30 top-full right-0 mt-2 w-60 max-w-[80vw] max-h-64 overflow-y-auto overscroll-contain rounded-2xl border border-line bg-surface p-1.5 shadow-xl shadow-black/15"
                >
                    {items.map((t) => (
                        <button
                            type="button"
                            role="option"
                            aria-selected={value === t}
                            tabIndex={-1}
                            key={t}
                            className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left hover:bg-subtle focus-visible:-outline-offset-2 aria-selected:bg-accent/10 aria-selected:text-accent-ink aria-selected:font-medium"
                            onClick={() => {
                                choose(t);
                                close();
                            }}
                        >
                            {t || "All topics"}
                            {value === t && <Check size={16} className="shrink-0" aria-hidden="true" />}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
