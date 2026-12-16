import { defineConfig } from "vitest/config";

// Unit tests for plain TypeScript modules (src/lib, src/data). Astro components and
// pages are covered by `astro check` and the build.
export default defineConfig({
    test: {
        include: ["src/**/*.test.ts"],
        environment: "node",
    },
});
