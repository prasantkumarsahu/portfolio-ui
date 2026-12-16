import { getCollection, type CollectionEntry } from "astro:content";

export type Post = CollectionEntry<"blog">;

/** Whether a post is published: drafts are shown only while developing. */
export const isVisible = (post: Pick<Post, "data">, dev = import.meta.env.DEV): boolean => dev || !post.data.draft;

/** Published posts, newest first. */
export async function getPosts(): Promise<Post[]> {
    const posts = await getCollection("blog", (post) => isVisible(post));
    return posts.sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
}

const WORDS_PER_MINUTE = 220;

/** Estimated reading time of a Markdown body, in whole minutes (at least 1). */
export function readingMinutes(markdown = ""): number {
    const words = markdown
        .replace(/```[\s\S]*?```/g, " ") // code blocks are skimmed, not read
        .replace(/[#>*_`[\]()!-]/g, " ")
        .split(/\s+/)
        .filter(Boolean).length;
    return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

export const formatDate = (date: Date): string =>
    date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
