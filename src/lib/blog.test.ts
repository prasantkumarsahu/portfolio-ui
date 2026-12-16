import { describe, expect, it, vi } from "vitest";

// blog.ts imports astro:content, which only exists inside Astro; these helpers don't use it.
vi.mock("astro:content", () => ({ getCollection: vi.fn() }));

const { formatDate, isVisible, readingMinutes } = await import("./blog");

describe("readingMinutes", () => {
    it("is at least one minute", () => {
        expect(readingMinutes("")).toBe(1);
        expect(readingMinutes("A short note.")).toBe(1);
    });

    it("counts about 220 words a minute", () => {
        expect(readingMinutes("word ".repeat(1100))).toBe(5);
    });

    it("leaves code blocks out", () => {
        const code = "```ts\n" + "const x = 1;\n".repeat(500) + "```";
        expect(readingMinutes(`${"word ".repeat(440)}\n${code}`)).toBe(2);
    });
});

describe("isVisible", () => {
    const post = (draft: boolean) => ({ data: { draft } }) as Parameters<typeof isVisible>[0];

    it("hides drafts from the built site", () => {
        expect(isVisible(post(true), false)).toBe(false);
        expect(isVisible(post(false), false)).toBe(true);
    });

    it("shows drafts while developing", () => {
        expect(isVisible(post(true), true)).toBe(true);
    });
});

describe("formatDate", () => {
    it("formats in UTC, so the date doesn't shift by time zone", () => {
        expect(formatDate(new Date("2026-12-16T00:00:00Z"))).toBe("16 Dec 2026");
    });
});
