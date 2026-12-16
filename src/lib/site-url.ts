/**
 * Public URL of the site, for canonical links, the sitemap, the RSS feed and social cards.
 * SITE_URL wins; on Vercel it falls back to the project's production domain.
 */
export function siteUrl(): URL | undefined {
    const url =
        process.env.SITE_URL ||
        (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);
    return url ? new URL(url) : undefined;
}

/** An absolute URL for a site path, or the path itself when the site URL is unknown. */
export const absolute = (path: string) => {
    const base = siteUrl();
    return base ? new URL(path, base).href : path;
};
