import type { LanguageModelV4 } from "@ai-sdk/provider";
import { wrapLanguageModel } from "ai";

/**
 * A model that makes its first attempt with `primary` and every retry with `backup`.
 *
 * The AI SDK calls the model again for each retry (`maxRetries` before any output,
 * `streamRetries` after the answer has started). On the free tier the usual failure is
 * "model overloaded", so retrying the same model tends to fail again; switching to a
 * different model, which has its own capacity, usually succeeds.
 *
 * Create one per request: the attempt count lives in this closure.
 */
export function withBackupOnRetry(primary: LanguageModelV4, backup: LanguageModelV4): LanguageModelV4 {
    let attempts = 0;
    return wrapLanguageModel({
        model: primary,
        middleware: {
            wrapStream: ({ doStream, params }) => (attempts++ === 0 ? doStream() : backup.doStream(params)),
        },
    });
}
