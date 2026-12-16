import { z } from "zod";

/** Front matter of a post: one Markdown file per post in src/content/blog; the file name is the URL slug. */
export const postSchema = z.object({
    title: z.string().min(1),
    /** One or two sentences: the list page, search results and social cards use it. */
    description: z.string().min(1).max(200),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    /** Drafts show in `npm run dev` only, never in the built site, the feed or the sitemap. */
    draft: z.boolean().default(false),
});

export type PostData = z.infer<typeof postSchema>;

export interface Post {
    /** URL slug: the file name without .md */
    id: string;
    data: PostData;
    /** Markdown body, without front matter */
    body: string;
}

/** Whether a post is published: drafts are shown only while developing. */
export const isVisible = (post: Pick<Post, "data">, dev = process.env.NODE_ENV === "development"): boolean =>
    dev || !post.data.draft;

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
