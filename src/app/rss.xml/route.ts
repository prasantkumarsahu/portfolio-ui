import { Feed } from "feed";
import { site } from "@/data/site";
import { list, href } from "@/lib/publishing";
import { siteUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
    const origin = new URL(request.url);
    // Next.js can normalize the loopback address to localhost in development.
    const host = request.headers.get("host");
    if (
        host &&
        ["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname) &&
        /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host)
    ) {
        origin.host = host;
    }
    const base = siteUrl() ?? origin;
    const at = (path: string) => new URL(path, base).href;
    const posts = await list("section=blog");

    const feed = new Feed({
        title: `Blogs · ${site.name}`,
        description: `Notes by ${site.name} on Java, Spring, Generative AI and building software.`,
        id: at("/blogs"),
        link: at("/blogs"),
        language: "en",
        copyright: `© ${new Date().getFullYear()} ${site.name}`,
        updated: posts.length ? new Date(Math.max(...posts.map((post) => Date.parse(post.updated)))) : undefined,
        feedLinks: { rss: at("/rss.xml") },
        author: { name: site.name, link: at("/") },
    });

    for (const post of posts) {
        feed.addItem({
            title: post.title,
            id: at(href(post)),
            link: at(href(post)),
            description: post.description,
            date: new Date(post.published),
            category: post.tags.map((name) => ({ name })),
        });
    }

    return new Response(feed.rss2(), { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
