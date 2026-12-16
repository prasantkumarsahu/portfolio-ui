import type { MetadataRoute } from "next";
import { projects } from "@/data/projects";
import { navPages } from "@/data/site";
import { getPosts } from "@/lib/blog";
import { siteUrl } from "@/lib/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    // A sitemap needs absolute URLs, so it stays empty until the site URL is known
    const base = siteUrl();
    if (!base) return [];

    // Indexable pages: home, the main navigation, one page per project and per published post
    const posts = await getPosts();
    const pages: { path: string; lastModified?: Date }[] = [
        { path: "/" },
        ...navPages.map((page) => ({ path: page.href })),
        ...projects.map((project) => ({ path: `/projects/${project.slug}` })),
        ...posts.map((post) => ({ path: `/blog/${post.id}`, lastModified: post.data.updatedDate ?? post.data.pubDate })),
    ];
    return pages.map(({ path, lastModified }) => ({ url: new URL(path, base).href, lastModified: lastModified ?? new Date() }));
}
