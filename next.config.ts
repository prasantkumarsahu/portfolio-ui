import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    async redirects() {
        return [{ source: "/blog/:path*", destination: "/blogs/:path*", permanent: true }];
    },
    turbopack: {
        rules: {
            // Tailwind CSS v4
            "*.css": { loaders: ["@tailwindcss/turbopack"] },
        },
    },
};

export default nextConfig;
