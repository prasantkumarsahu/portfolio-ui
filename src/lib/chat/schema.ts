import { z } from "zod";
import { CHAT_LIMITS } from "./limits";

/**
 * Request body sent by the AI SDK's DefaultChatTransport. Only plain text parts are
 * accepted from visitors; the assistant's own earlier answers are accepted as sent back
 * (text parts, plus step markers the SDK adds), but trimmed to text before reaching the model.
 */
const textPart = z.object({ type: z.literal("text"), text: z.string() });

const userMessage = z.object({
    id: z.string().max(100),
    role: z.literal("user"),
    parts: z
        .array(textPart.extend({ text: z.string().trim().min(1).max(CHAT_LIMITS.maxMessageChars) }))
        .min(1)
        .max(4),
});

const assistantMessage = z.object({
    id: z.string().max(100),
    role: z.literal("assistant"),
    parts: z
        .array(z.looseObject({ type: z.string() }))
        .max(50)
        .transform((parts) => parts.filter((part) => textPart.safeParse(part).success) as z.infer<typeof textPart>[]),
});

export const chatRequestSchema = z.object({
    messages: z
        .array(z.discriminatedUnion("role", [userMessage, assistantMessage]))
        .min(1)
        .max(CHAT_LIMITS.maxMessages)
        .refine((messages) => messages.at(-1)?.role === "user", "The last message must come from the visitor."),
});

export type ChatRequest = z.infer<typeof chatRequestSchema>;
export type ChatMessage = ChatRequest["messages"][number];

/** The most recent messages, starting on a visitor message, for the model's context. */
export function recentMessages(messages: ChatMessage[], limit: number = CHAT_LIMITS.contextMessages): ChatMessage[] {
    const recent = messages.slice(-limit);
    const firstUser = recent.findIndex((message) => message.role === "user");
    return firstUser === -1 ? [] : recent.slice(firstUser).filter((message) => message.parts.length > 0);
}
