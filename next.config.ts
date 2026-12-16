import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    turbopack: {
        rules: {
            // Tailwind CSS v4
            "*.css": { loaders: ["@tailwindcss/turbopack"] },
        },
    },
};

export default nextConfig;
