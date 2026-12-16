import { APICallError, type LanguageModelV4StreamPart } from "@ai-sdk/provider";
import { simulateReadableStream, streamText } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import { describe, expect, it } from "vitest";
import { withBackupOnRetry } from "./fallback-model";

const usage = {
    inputTokens: { total: 1, noCache: 1, cacheRead: 0, cacheWrite: 0 },
    outputTokens: { total: 1, text: 1, reasoning: 0 },
};

const answer = (text: string): LanguageModelV4StreamPart[] => [
    { type: "text-start", id: "1" },
    { type: "text-delta", id: "1", delta: text },
    { type: "text-end", id: "1" },
    { type: "finish", finishReason: { unified: "stop", raw: "stop" }, usage },
];

const streaming = (chunks: LanguageModelV4StreamPart[]) => ({ stream: simulateReadableStream({ chunks }) });

// The shape of Gemini's free-tier "high demand" 503
const overloaded = () => {
    throw new APICallError({
        message: "This model is currently experiencing high demand.",
        url: "https://generativelanguage.googleapis.com",
        requestBodyValues: {},
        statusCode: 503,
        isRetryable: true,
    });
};

describe("withBackupOnRetry", () => {
    it("answers with the primary model when it works", async () => {
        const primary = new MockLanguageModelV4({ doStream: async () => streaming(answer("from primary")) });
        const backup = new MockLanguageModelV4({ doStream: async () => streaming(answer("from backup")) });

        const result = streamText({ model: withBackupOnRetry(primary, backup), prompt: "Hi" });

        expect(await result.text).toBe("from primary");
        expect(backup.doStreamCalls).toHaveLength(0);
    });

    it("retries on the backup model when the primary fails", async () => {
        const primary = new MockLanguageModelV4({ doStream: overloaded });
        const backup = new MockLanguageModelV4({ doStream: async () => streaming(answer("from backup")) });

        const result = streamText({ model: withBackupOnRetry(primary, backup), prompt: "Hi", maxRetries: 2 });

        expect(await result.text).toBe("from backup");
        expect(primary.doStreamCalls).toHaveLength(1);
        expect(backup.doStreamCalls).toHaveLength(1);
        // The backup gets the same request as the primary did
        expect(backup.doStreamCalls[0].prompt).toEqual(primary.doStreamCalls[0].prompt);
    });
});
