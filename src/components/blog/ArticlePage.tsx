import { ArrowLeft } from "lucide-react";
import { cache } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ApiError } from "@/lib/api";
import { sectionPath, type Post, list, blogApi, href, minutes } from "@/lib/publishing";
import { pageMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/posts";
import { Cards } from "./Library";
import BlogEngagement from "./BlogEngagement";
import { Body, ReaderTools } from "./Body";
const load = cache(async (section: string, id: string) => {
    if (!/^article-[a-f0-9]{32}$/.test(id)) notFound();
    try {
        const p = await blogApi<Post>("articles/" + id);
        if (p.section !== section) notFound();
        return p;
    } catch (e) {
        if (e instanceof ApiError && e.status === 404) notFound();
        throw e;
    }
});
export async function articleMetadata(section: string, id: string) {
    const p = await load(section, id);
    return pageMetadata({ title: p.title, path: href(p), description: p.description });
}
export async function articlePage(section: string, id: string) {
    const p = await load(section, id);
    const related = (await list("section=" + section))
        .filter((a) => a.id !== id && a.tags.some((t) => p.tags.includes(t)))
        .slice(0, 3);
    return (
        <div className="mx-auto max-w-3xl px-5 sm:px-6 py-10 sm:py-12 grid grid-cols-1 wrap-anywhere gap-7 sm:gap-8">
            <header className="grid gap-5">
                <Link
                    href={sectionPath(p.section)}
                    className="inline-flex items-center gap-2 text-sm text-muted hover:text-accent-ink w-fit"
                >
                    <ArrowLeft size={16} aria-hidden="true" /> Back to {section === "blog" ? "Blogs" : "Community"}
                </Link>
                <h1 className="font-semibold text-[clamp(2rem,5vw,3.125rem)] leading-[1.12] tracking-[-0.04em] text-balance">
                    {p.title}
                </h1>
                {p.description && <p className="text-base sm:text-lg leading-relaxed text-muted">{p.description}</p>}
                <div className="flex items-center justify-between gap-3">
                    <Link className="flex items-center gap-3 group min-w-0" href={"/author/" + p.owner}>
                        <span
                            className="grid size-10 shrink-0 place-items-center rounded-full bg-subtle border border-line text-accent-ink text-sm font-semibold"
                            aria-hidden="true"
                        >
                            {p.author
                                .trim()
                                .split(/\s+/)
                                .slice(0, 2)
                                .map((name) => name[0])
                                .join("")
                                .toUpperCase()}
                        </span>
                        <span className="grid gap-0.5">
                            <span className="font-medium text-sm group-hover:text-accent-ink">{p.author}</span>
                            <span className="text-xs text-muted">
                                {formatDate(new Date(p.published))} · {minutes(p)} min read
                            </span>
                        </span>
                    </Link>
                    <ReaderTools id={id} />
                </div>
            </header>
            <Body doc={p.body} />
            <BlogEngagement slug={id} />
            {related.length > 0 && (
                <section>
                    <h2 className="text-2xl">Related articles</h2>
                    <Cards posts={related} />
                </section>
            )}
        </div>
    );
}
