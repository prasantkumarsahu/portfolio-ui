import { Feed } from "feed";
import { site } from "@/data/site";
import { getPosts } from "@/lib/blog";
import { siteUrl } from "@/lib/site-url";

export const dynamic = "force-static";

export async function GET() {
    // Feed links must be absolute; without a site URL they fall back to the dev server's origin
    const base = siteUrl() ?? new URL("http://localhost:3000");
    const at = (path: string) => new URL(path, base).href;
    const posts = await getPosts();

    const feed = new Feed({
        title: `Blog · ${site.name}`,
        description: `Notes by ${site.name} on Java, Spring, Generative AI and building software.`,
        id: at("/"),
        link: at("/"),
        language: "en",
        copyright: `© ${new Date().getFullYear()} ${site.name}`,
        updated: posts[0]?.data.pubDate,
        feedLinks: { rss: at("/rss.xml") },
        author: { name: site.name, link: at("/") },
    });

    for (const post of posts) {
        feed.addItem({
            title: post.data.title,
            id: at(`/blog/${post.id}`),
            link: at(`/blog/${post.id}`),
            description: post.data.description,
            date: post.data.pubDate,
            category: post.data.tags.map((name) => ({ name })),
        });
    }

    return new Response(feed.rss2(), { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
