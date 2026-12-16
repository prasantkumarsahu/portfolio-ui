import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

/** Blog posts: one Markdown file per post in src/content/blog; the file name is the URL slug. */
const blog = defineCollection({
    loader: glob({ pattern: "**/*.md", base: "./src/content/blog" }),
    schema: z.object({
        title: z.string().min(1),
        /** One or two sentences: the list page, search results and social cards use it. */
        description: z.string().min(1).max(200),
        pubDate: z.coerce.date(),
        updatedDate: z.coerce.date().optional(),
        tags: z.array(z.string()).default([]),
        /** Drafts show in `npm run dev` only, never in the built site, the feed or the sitemap. */
        draft: z.boolean().default(false),
    }),
});

export const collections = { blog };
