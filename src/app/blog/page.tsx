import { ArrowRight, Rss } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import Container from "@/components/ui/Container";
import SectionHeader from "@/components/ui/SectionHeader";
import Tag from "@/components/ui/Tag";
import { site } from "@/data/site";
import { formatDate, getPosts, readingMinutes } from "@/lib/blog";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
    title: `Blog · ${site.name}`,
    description: `Notes by ${site.name} on Java, Spring, Generative AI and building software.`,
    path: "/blog",
});

export default async function BlogPage() {
    const posts = await getPosts();

    return (
        <section aria-labelledby="blog-title">
            <Container className="flex flex-col gap-10 pt-12 pb-16 lg:pt-16 lg:pb-22">
                <SectionHeader
                    index="06"
                    eyebrow="Writing"
                    title="Notes from building things."
                    description="What I learn shipping Java services, Generative AI features and side projects."
                    headingId="blog-title"
                    level={1}
                >
                    <a href="/rss.xml" className="inline-flex w-fit items-center gap-1.5 text-sm text-muted transition-colors hover:text-ink">
                        <Rss size={14} /> RSS feed
                    </a>
                </SectionHeader>

                {posts.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-line p-8 text-center text-sm text-muted" data-reveal>
                        The first posts are on their way. Follow the{" "}
                        <a href="/rss.xml" className="text-accent-ink hover:underline">
                            RSS feed
                        </a>{" "}
                        to hear when they&apos;re up.
                    </p>
                ) : (
                    <ol className="flex flex-col">
                        {posts.map((post, i) => (
                            <li
                                key={post.id}
                                className="border-t border-line last:border-b"
                                data-reveal
                                style={{ "--reveal-i": Math.min(i, 5) } as CSSProperties}
                            >
                                <Link
                                    href={`/blog/${post.id}`}
                                    className="group grid gap-3 py-7 transition-colors sm:grid-cols-[140px_minmax(0,1fr)] sm:gap-8"
                                >
                                    <p className="text-sm text-muted">
                                        <time dateTime={post.data.pubDate.toISOString()}>{formatDate(post.data.pubDate)}</time>
                                        {post.data.draft && <span className="ml-2 text-[10px] text-accent-ink uppercase">Draft</span>}
                                    </p>
                                    <div className="flex flex-col gap-2">
                                        <h2 className="text-xl font-medium text-ink transition-colors group-hover:text-accent-ink">
                                            {post.data.title}
                                        </h2>
                                        <p className="max-w-180 text-[15px] leading-[1.65] text-muted">{post.data.description}</p>
                                        <div className="flex flex-wrap items-center gap-2 pt-1">
                                            <span className="mr-1 text-xs text-muted">{readingMinutes(post.body)} min read</span>
                                            {post.data.tags.map((tag) => (
                                                <Tag key={tag}>{tag}</Tag>
                                            ))}
                                            <ArrowRight
                                                size={14}
                                                className="ml-auto text-muted transition-transform duration-300 group-hover:translate-x-0.5"
                                            />
                                        </div>
                                    </div>
                                </Link>
                            </li>
                        ))}
                    </ol>
                )}
            </Container>
        </section>
    );
}
