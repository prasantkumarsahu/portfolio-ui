import { describe, expect, it } from "vitest";
import { formatDate, isVisible, postSchema, readingMinutes } from "./posts";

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

describe("postSchema", () => {
    it("fills in defaults and parses dates", () => {
        const data = postSchema.parse({ title: "T", description: "D", pubDate: "2026-12-16" });
        expect(data).toMatchObject({ tags: [], draft: false });
        expect(data.pubDate.toISOString()).toBe("2026-12-16T00:00:00.000Z");
    });

    it("rejects a description too long for search results", () => {
        expect(() => postSchema.parse({ title: "T", description: "x".repeat(201), pubDate: "2026-12-16" })).toThrow();
    });
});

describe("formatDate", () => {
    it("formats in UTC, so the date doesn't shift by time zone", () => {
        expect(formatDate(new Date("2026-12-16T00:00:00Z"))).toBe("16 Dec 2026");
    });
});
