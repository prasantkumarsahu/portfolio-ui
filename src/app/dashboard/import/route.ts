import { readFile } from "node:fs/promises";
import matter from "gray-matter";
import { MarkdownManager } from "@tiptap/markdown";
import StarterKit from "@tiptap/starter-kit";
import { api } from "@/lib/api";
export async function POST(request: Request) {
    const token = request.headers.get("authorization")?.replace(/^Bearer /, "");
    if (!token || !(await api<{ is_admin: boolean }>("/me", { token, cache: "no-store" }).catch(() => null))?.is_admin)
        return new Response(null, { status: 403 });
    const file = await readFile(process.cwd() + "/src/content/blog/ask-about-me-chatbot-on-a-free-tier.md", "utf8");
    const { data, content } = matter(file);
    const body = new MarkdownManager({ extensions: [StarterKit] }).parse(content);
    return Response.json(
        { title: data.title, description: data.description, tags: data.tags, body },
        { headers: { "Cache-Control": "no-store" } },
    );
}
