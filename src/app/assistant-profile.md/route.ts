import { buildProfile } from "@/lib/profile";

export const dynamic = "force-static";

/** The facts the "Ask about me" assistant answers from, read by the API. */
export function GET() {
    return new Response(buildProfile(), {
        headers: { "Content-Type": "text/markdown; charset=utf-8", "X-Robots-Tag": "noindex" },
    });
}
