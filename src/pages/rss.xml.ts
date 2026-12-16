import rss from "@astrojs/rss";
import type { APIRoute } from "astro";
import { site as profile } from "../data/site";
import { getPosts } from "../lib/blog";

export const GET: APIRoute = async ({ site }) => {
    const posts = await getPosts();
    return rss({
        title: `Blog · ${profile.name}`,
        description: `Notes by ${profile.name} on Java, Spring, Generative AI and building software.`,
        // Feed links must be absolute; without SITE_URL they fall back to the dev server's origin
        site: site ?? "http://localhost:4321",
        items: posts.map((post) => ({
            title: post.data.title,
            description: post.data.description,
            pubDate: post.data.pubDate,
            link: `/blog/${post.id}`,
            categories: post.data.tags,
        })),
    });
};
