import { afterEach, expect, it, vi } from "vitest";
import { GET } from "./route";
import { list } from "@/lib/publishing";
vi.mock("@/lib/publishing", async (importOriginal) => ({
    ...(await importOriginal<typeof import("@/lib/publishing")>()),
    list: vi.fn(),
}));
afterEach(() => vi.unstubAllEnvs());
it.each(["", "https://example.org"])("links to the current feed and articles with SITE_URL=%s", async (configured) => {
    vi.stubEnv("SITE_URL", configured);
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "");
    const origin = "http://127.0.0.1:3097";
    const base = configured || origin;
    vi.mocked(list).mockResolvedValue([
        {
            id: "article-1",
            section: "blog",
            title: "A & B",
            published: "2026-12-16T00:00:00Z",
            updated: "2026-12-16T01:00:00Z",
            tags: [],
            description: "Example",
            words: 5,
            owner: "1",
            author: "Writer",
        },
    ]);
    const res = await GET(new Request("http://localhost:3097/rss.xml", { headers: { host: new URL(origin).host } }));
    expect(res.headers.get("Content-Type")).toContain("application/rss+xml");
    const xml = await res.text();
    expect(list).toHaveBeenCalledWith("section=blog");
    expect(xml).toContain(base + "/rss.xml");
    expect(xml).toContain("<link>" + base + "/blogs</link>");
    expect(xml).toContain("<link>" + base + "/blogs/article-1</link>");
});
