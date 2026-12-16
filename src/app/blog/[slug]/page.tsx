import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import BlogEngagement from "@/components/blog/BlogEngagement";
import Container from "@/components/ui/Container";
import Eyebrow from "@/components/ui/Eyebrow";
import Tag from "@/components/ui/Tag";
import { site } from "@/data/site";
import { formatDate, getPost, getPosts, readingMinutes, renderMarkdown } from "@/lib/blog";
import { pageMetadata } from "@/lib/seo";

// Posts are files in the repo: every page is built ahead, anything else is a 404
export const dynamicParams = false;

export async function generateStaticParams() {
    return (await getPosts()).map((post) => ({ slug: post.id }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
    const { slug } = await params;
    const found = await getPost(slug);
    if (!found) return {};
    const { title, description, draft } = found.post.data;
    return pageMetadata({ title: `${title} · ${site.name}`, description, path: `/blog/${slug}`, noindex: draft });
}

const neighbourLink = "flex flex-col gap-1 rounded-lg border border-line p-4 transition-colors hover:border-accent/60 hover:bg-subtle";

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
    const { slug } = await params;
    const found = await getPost(slug);
    if (!found) notFound();

    const { post, newer, older } = found;
    const { title, description, pubDate, updatedDate, tags, draft } = post.data;
    const html = await renderMarkdown(post.body);

    return (
        <article aria-labelledby="post-title">
            <Container className="flex flex-col gap-10 pt-10 pb-16 lg:pt-14 lg:pb-22">
                <Link
                    href="/blog"
                    className="group inline-flex w-fit items-center gap-1.5 text-sm text-muted transition-colors hover:text-ink"
                >
                    <ArrowLeft size={14} className="transition-transform duration-300 group-hover:-translate-x-0.5" />
                    All posts
                </Link>

                <header className="mx-auto flex w-full max-w-180 flex-col gap-5 motion-safe:animate-fade-up">
                    <Eyebrow>
                        {draft && <span className="text-accent-ink">Draft · </span>}
                        <time dateTime={pubDate.toISOString()}>{formatDate(pubDate)}</time>
                        {" · "}
                        {readingMinutes(post.body)} min read
                    </Eyebrow>
                    <h1 id="post-title" className="text-4xl leading-[1.15] font-medium text-ink sm:text-5xl">
                        {title}
                    </h1>
                    <p className="text-[17px] leading-[1.65] text-muted">{description}</p>
                    {(tags.length > 0 || updatedDate) && (
                        <div className="flex flex-wrap items-center gap-2">
                            {tags.map((tag) => (
                                <Tag key={tag}>{tag}</Tag>
                            ))}
                            {updatedDate && (
                                <span className="text-xs text-muted">
                                    Updated <time dateTime={updatedDate.toISOString()}>{formatDate(updatedDate)}</time>
                                </span>
                            )}
                        </div>
                    )}
                </header>

                {/* Rendered from a Markdown file in this repo */}
                <div
                    className="prose-post mx-auto w-full max-w-180 border-t border-line pt-8"
                    dangerouslySetInnerHTML={{ __html: html }}
                />

                <BlogEngagement slug={post.id} />

                {(newer || older) && (
                    <nav aria-label="More posts" className="mx-auto grid w-full max-w-180 gap-4 border-t border-line pt-8 sm:grid-cols-2">
                        {older ? (
                            <Link href={`/blog/${older.id}`} className={neighbourLink}>
                                <span className="inline-flex items-center gap-1 text-[10px] text-muted uppercase">
                                    <ArrowLeft size={10} /> Older
                                </span>
                                <span className="text-sm font-medium text-ink">{older.data.title}</span>
                            </Link>
                        ) : (
                            <span />
                        )}
                        {newer && (
                            <Link href={`/blog/${newer.id}`} className={`${neighbourLink} items-end text-right`}>
                                <span className="inline-flex items-center gap-1 text-[10px] text-muted uppercase">
                                    Newer <ArrowRight size={10} />
                                </span>
                                <span className="text-sm font-medium text-ink">{newer.data.title}</span>
                            </Link>
                        )}
                    </nav>
                )}
            </Container>
        </article>
    );
}
