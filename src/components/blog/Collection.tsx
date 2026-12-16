import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, PenLine } from "lucide-react";
import { list, type Article } from "@/lib/publishing";
import Library from "./Library";
import Container from "../ui/Container";

export default async function Collection({
    section,
    author,
    tag = "",
}: {
    section?: Article["section"];
    author?: string;
    tag?: string;
}) {
    if (author && !/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(author)) notFound();
    const filter = author ? "author=" + author : "section=" + section;
    const posts = await list(filter);
    if (author && !posts.length) notFound();
    return (
        <Container className="max-w-4xl py-10 sm:py-14 wrap-anywhere">
            {author && (
                <Link
                    href={posts[0].section === "community" ? "/community" : "/blogs"}
                    className="inline-flex items-center gap-2 mb-5 text-sm text-muted hover:text-accent-ink"
                >
                    <ArrowLeft size={16} />
                    Back to {posts[0].section === "community" ? "Community" : "Blogs"}
                </Link>
            )}
            <header className="flex items-center justify-between gap-4">
                <h1 className="text-4xl sm:text-5xl tracking-tight font-semibold">{author ? posts[0].author : "Blogs"}</h1>
                {!author && (
                    <Link
                        className="inline-flex items-center gap-2 rounded-xl bg-ink text-canvas px-4 py-2.5 text-sm font-medium hover:opacity-85"
                        href="/dashboard"
                    >
                        <PenLine size={16} aria-hidden="true" />
                        Writer dashboard
                    </Link>
                )}
            </header>
            <p className="mt-3 text-muted leading-relaxed">
                {author
                    ? posts.length + (posts.length === 1 ? " published article" : " published articles")
                    : section === "blog"
                      ? "Prasant’s notes on Java, AI and building software."
                      : "Articles by guest authors from the developer community."}
            </p>
            <Library key={filter + tag} initial={posts} filter={filter} tag={tag} section={section} />
        </Container>
    );
}
