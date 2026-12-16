import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Unit tests for plain TypeScript modules (src/lib, src/data). Components and pages
// are covered by the type check and `next build`.
export default defineConfig({
    resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
    test: {
        include: ["src/**/*.test.ts"],
        environment: "node",
    },
});
