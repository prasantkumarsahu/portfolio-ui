import { defineConfig } from "vitest/config";

// Unit tests for plain TypeScript modules (src/lib, src/data). Components and pages
// are covered by the type check and `next build`.
export default defineConfig({
    test: {
        include: ["src/**/*.test.ts"],
        environment: "node",
    },
});
