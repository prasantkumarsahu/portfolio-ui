import type { MetadataRoute } from "next";
import { projects } from "@/data/projects";
import { navPages } from "@/data/site";
import { list, href } from "@/lib/publishing";
import { siteUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    // A sitemap needs absolute URLs, so it stays empty until the site URL is known
    const base = siteUrl();
    if (!base) return [];

    // Indexable pages: home, the main navigation, one page per project and per published post
    const posts = await list();
    const pages: { path: string; lastModified?: Date }[] = [
        { path: "/" },
        { path: "/community" },
        ...navPages.map((page) => ({ path: page.href })),
        ...projects.map((project) => ({ path: `/projects/${project.slug}` })),
        ...posts.map((post) => ({ path: href(post), lastModified: new Date(post.updated) })),
    ];
    return pages.map(({ path, lastModified }) => ({ url: new URL(path, base).href, lastModified: lastModified ?? new Date() }));
}
