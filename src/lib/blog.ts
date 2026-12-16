import "server-only";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { cache } from "react";
import rehypeShiki from "@shikijs/rehype";
import matter from "gray-matter";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import { isVisible, postSchema, type Post } from "./posts";

export { formatDate, readingMinutes, type Post } from "./posts";

const POSTS_DIR = path.join(process.cwd(), "src/content/blog");

/** Every post file, parsed and checked. A bad front matter fails the build with the file name. */
const readAll = cache(async (): Promise<Post[]> => {
    const files = (await readdir(POSTS_DIR)).filter((file) => file.endsWith(".md"));
    return Promise.all(
        files.map(async (file) => {
            const { data, content } = matter(await readFile(path.join(POSTS_DIR, file), "utf8"));
            const parsed = postSchema.safeParse(data);
            if (!parsed.success) throw new Error(`Invalid front matter in src/content/blog/${file}: ${parsed.error.message}`);
            return { id: file.replace(/\.md$/, ""), data: parsed.data, body: content };
        }),
    );
});

/** Published posts, newest first. */
export async function getPosts(): Promise<Post[]> {
    const posts = (await readAll()).filter((post) => isVisible(post));
    return posts.sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
}

/** A published post with its neighbours in the list, or undefined. */
export async function getPost(slug: string) {
    const posts = await getPosts();
    const i = posts.findIndex((post) => post.id === slug);
    if (i === -1) return undefined;
    return { post: posts[i], newer: posts[i - 1], older: posts[i + 1] };
}

const processor = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(rehypeShiki, { theme: "github-dark" })
    .use(rehypeStringify);

/** HTML of a post's Markdown. Posts are written in this repo, so the HTML is trusted. */
export async function renderMarkdown(markdown: string): Promise<string> {
    return String(await processor.process(markdown));
}
