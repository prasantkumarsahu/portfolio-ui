import type { APIRoute } from "astro";
import { GEMINI_BACKUP_MODEL, GEMINI_MODEL, GOOGLE_GENERATIVE_AI_API_KEY } from "astro:env/server";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { convertToModelMessages, createUIMessageStreamResponse, streamText, toUIMessageStream } from "ai";
import { withBackupOnRetry } from "../../lib/chat/fallback-model";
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

    if (!GOOGLE_GENERATIVE_AI_API_KEY) {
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

    const google = createGoogleGenerativeAI({ apiKey: GOOGLE_GENERATIVE_AI_API_KEY });

    const result = streamText({
        // Retries go to a second model: when the free tier says one is overloaded,
        // asking it again usually fails too.
        model: withBackupOnRetry(google(GEMINI_MODEL), google(GEMINI_BACKUP_MODEL)),
        instructions,
        messages: await convertToModelMessages(recentMessages(parsed.data.messages)),
        maxOutputTokens: CHAT_LIMITS.maxOutputTokens,
        abortSignal: request.signal,
        maxRetries: 2, // errors before the answer starts
        streamRetries: 1, // errors partway through; the client shows only the retried answer
        providerOptions: {
            // Short factual answers need little reasoning; keeps replies fast and within quota
            google: { thinkingConfig: { thinkingLevel: "minimal" } },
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
