import type { APIRoute } from "astro";
import { OPENAI_API_KEY, OPENAI_MODEL } from "astro:env/server";
import { createOpenAI } from "@ai-sdk/openai";
import { convertToModelMessages, createUIMessageStreamResponse, streamText, toUIMessageStream } from "ai";
import { buildInstructions } from "../../lib/chat/instructions";
import { CHAT_LIMITS } from "../../lib/chat/limits";
import { chatRequestSchema, recentMessages } from "../../lib/chat/schema";
import { RateLimiter } from "../../lib/rate-limit";

// Runs on demand as a Vercel Function; every other page is static.
export const prerender = false;

const limiter = new RateLimiter([
    { limit: 8, windowMs: 60_000 }, // bursts
    { limit: 60, windowMs: 24 * 60 * 60_000 }, // a day
]);

const instructions = buildInstructions();

const text = (body: string, status: number, headers: Record<string, string> = {}) =>
    new Response(body, { status, headers: { "Content-Type": "text/plain; charset=utf-8", ...headers } });

function clientKey(request: Request, clientAddress: () => string): string {
    const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
    if (forwarded) return forwarded;
    try {
        return clientAddress();
    } catch {
        return "unknown";
    }
}

export const POST: APIRoute = async (context) => {
    const { request, url } = context;
    // Browsers always send Origin on POST; refuse other sites calling this endpoint.
    const origin = request.headers.get("origin");
    if (origin && new URL(origin).host !== url.host) return text("Forbidden.", 403);

    if (!OPENAI_API_KEY) {
        return text("The chat isn't set up yet. Please use the contact page instead.", 503);
    }

    const verdict = limiter.check(clientKey(request, () => context.clientAddress));
    if (!verdict.allowed) {
        return text("You're sending messages quickly. Please wait a moment and try again.", 429, {
            "Retry-After": String(verdict.retryAfterSeconds),
        });
    }

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return text("Invalid request.", 400);
    }

    const parsed = chatRequestSchema.safeParse(body);
    if (!parsed.success) {
        const tooLong = parsed.error.issues.some((issue) => issue.code === "too_big" && issue.path.includes("text"));
        return text(
            tooLong ? `Please keep messages under ${CHAT_LIMITS.maxMessageChars} characters.` : "Invalid request.",
            400,
        );
    }

    const openai = createOpenAI({ apiKey: OPENAI_API_KEY });

    const result = streamText({
        model: openai(OPENAI_MODEL),
        instructions,
        messages: await convertToModelMessages(recentMessages(parsed.data.messages)),
        maxOutputTokens: CHAT_LIMITS.maxOutputTokens,
        abortSignal: request.signal,
        providerOptions: {
            openai: { store: false, reasoningEffort: "low", textVerbosity: "low" },
        },
        onError: ({ error }) => console.error("[chat] model error", error),
    });

    return createUIMessageStreamResponse({
        stream: toUIMessageStream({
            stream: result.stream,
            // Details stay in the server log; visitors get a generic message.
            onError: () => "Sorry, something went wrong. Please try again.",
        }),
    });
};
