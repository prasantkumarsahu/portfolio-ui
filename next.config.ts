import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    turbopack: {
        rules: {
            // Tailwind CSS v4
            "*.css": { loaders: ["@tailwindcss/turbopack"] },
        },
    },
    // Old Astro-era URLs that may be bookmarked or indexed
    async redirects() {
        return [{ source: "/sitemap.xml.ts", destination: "/sitemap.xml", permanent: true }];
    },
};

export default nextConfig;
