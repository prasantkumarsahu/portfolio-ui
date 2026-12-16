/** Limits shared by the chat panel and the API (app/chat/limits.py in portfolio-api). */
export const CHAT_LIMITS = {
    /** Characters in one visitor message */
    maxMessageChars: 500,
    /** Messages accepted in one request (the conversation so far) */
    maxMessages: 40,
    /** Most recent messages passed to the model; older ones are dropped to bound cost */
    contextMessages: 12,
    /** Cap on the length of one answer */
    maxOutputTokens: 700,
} as const;
