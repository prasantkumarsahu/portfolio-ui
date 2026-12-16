"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { ArrowUp, Mail, RotateCcw, Sparkles, Square, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type SubmitEvent } from "react";
import { contactChannels, site } from "../../data/site";
import { CHAT_LIMITS } from "../../lib/chat/limits";
import { onChatOpen } from "../../lib/chat/launcher";
import { API_URL, api } from "../../lib/api";
import { useAuth } from "../account/AuthProvider";
import { ChatMarkdown } from "./ChatMarkdown";
import { loadMessages, saveMessages } from "./storage";

const firstName = site.name.split(" ")[0];
const email = contactChannels.find((channel) => channel.icon === "mail");

const suggestions = [
    `What does ${firstName} work on at the moment?`,
    `Which AI projects has ${firstName} built?`,
    `When can ${firstName} join a new team?`,
    `What is ${firstName}'s core tech stack?`,
];

// When the server retries an answer that failed partway, the retry arrives as a new
// text part after the cut-off one, so show only the latest.
const textOf = (message: UIMessage) =>
    message.parts.findLast((part) => part.type === "text")?.text ?? "";

export default function ChatPanel() {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const inputRef = useRef<HTMLTextAreaElement>(null);
    const endRef = useRef<HTMLDivElement>(null);
    const [input, setInput] = useState("");

    const { account, token } = useAuth();
    // Signed-in visitors send their token, so the API saves the conversation for them
    const transport = useMemo(
        () =>
            new DefaultChatTransport({
                api: `${API_URL}/chat`,
                headers: async (): Promise<Record<string, string>> => {
                    const auth = await token();
                    return auth ? { Authorization: `Bearer ${auth}` } : {};
                },
            }),
        [token],
    );
    const initialMessages = useMemo(loadMessages, []);
    const { messages, sendMessage, status, stop, error, clearError, setMessages, regenerate } = useChat({
        transport,
        messages: initialMessages,
    });

    const busy = status === "submitted" || status === "streaming";

    const ask = useCallback(
        (question: string) => {
            const text = question.trim().slice(0, CHAT_LIMITS.maxMessageChars);
            if (!text || busy) return;
            clearError();
            void sendMessage({ text });
            setInput("");
        },
        [busy, clearError, sendMessage],
    );

    // Grow the textarea with its content, up to a few lines. It can only be measured
    // while the dialog is open, so this also runs on open.
    const fitInput = useCallback(() => {
        const el = inputRef.current;
        if (!el || !el.offsetParent) return;
        el.style.height = "auto";
        el.style.height = `${Math.min(el.scrollHeight, 144)}px`;
    }, []);
    useEffect(fitInput, [input, fitInput]);

    // Open on request from any [data-chat-open] trigger on the page
    const askRef = useRef(ask);
    useEffect(() => {
        askRef.current = ask;
    }, [ask]);
    useEffect(
        () =>
            onChatOpen(({ question }) => {
                const dialog = dialogRef.current;
                if (dialog && !dialog.open) dialog.showModal();
                fitInput();
                if (question) askRef.current(question);
                else requestAnimationFrame(() => inputRef.current?.focus());
            }),
        [fitInput],
    );

    useEffect(() => saveMessages(messages), [messages]);

    // On sign-in, bring back the visitor's last saved conversation if this tab has none
    const messageCount = useRef(messages.length);
    messageCount.current = messages.length;
    useEffect(() => {
        if (!account) return;
        let cancelled = false;
        (async () => {
            try {
                const saved = await api<{ messages: UIMessage[] }>("/chat/history", { token: await token() });
                if (!cancelled && messageCount.current === 0 && saved.messages.length) setMessages(saved.messages);
            } catch {
                // Not available: the chat starts fresh
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [account, token, setMessages]);

    // Keep the newest message in view while answers stream in
    useEffect(() => {
        endRef.current?.scrollIntoView({ block: "end" });
    }, [messages, status]);

    const onSubmit = (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        ask(input);
    };

    const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
        if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault();
            ask(input);
        }
    };

    const reset = () => {
        stop();
        clearError();
        setMessages([]);
        inputRef.current?.focus();
        // Starting over also forgets the saved copy
        if (account) void token().then((auth) => api("/chat/history", { method: "DELETE", token: auth }).catch(() => {}));
    };

    const close = () => dialogRef.current?.close();

    const lastMessage = messages.at(-1);
    const waitingForFirstToken =
        status === "submitted" || (status === "streaming" && lastMessage?.role === "assistant" && !textOf(lastMessage));

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="chat-title"
            className="chat-sheet fixed inset-y-0 right-0 left-auto m-0 flex h-dvh max-h-none w-full max-w-none flex-col border-l border-line bg-surface p-0 text-ink shadow-[0_32px_80px_-24px_rgb(0_0_0/0.5)] not-open:hidden backdrop:bg-black/40 backdrop:backdrop-blur-sm sm:w-[440px]"
            onClick={(event) => event.target === event.currentTarget && close()}
        >
            <header className="flex items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent-ink">
                    <Sparkles size={18} aria-hidden="true" />
                </span>
                <div className="flex min-w-0 flex-1 flex-col">
                    <h2 id="chat-title" className="truncate text-sm font-medium">
                        Ask about {firstName}
                    </h2>
                    <p className="truncate text-xs text-muted">AI answers from this portfolio</p>
                </div>
                {messages.length > 0 && (
                    <button
                        type="button"
                        onClick={reset}
                        className="flex size-9 cursor-pointer items-center justify-center rounded-lg border border-line text-muted transition-colors hover:bg-subtle hover:text-ink"
                        aria-label="Start a new conversation"
                        title="New conversation"
                    >
                        <RotateCcw size={16} />
                    </button>
                )}
                <button
                    type="button"
                    onClick={close}
                    className="flex size-9 cursor-pointer items-center justify-center rounded-lg border border-line text-ink transition-colors hover:bg-subtle"
                    aria-label="Close"
                    title="Close (Esc)"
                >
                    <X size={18} />
                </button>
            </header>

            <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-5 sm:px-5">
                {messages.length === 0 ? (
                    <div className="flex flex-col gap-6">
                        <div className="flex flex-col gap-2">
                            <p className="text-lg font-medium">Hi! Ask me anything about {firstName}.</p>
                            <p className="text-sm leading-[1.6] text-muted">
                                Experience, projects, skills or availability. Answers come from this site and are
                                written by AI, so double-check anything important with {firstName}.
                            </p>
                        </div>
                        <ul className="flex flex-col gap-2" aria-label="Suggested questions">
                            {suggestions.map((question) => (
                                <li key={question}>
                                    <button
                                        type="button"
                                        onClick={() => ask(question)}
                                        className="w-full cursor-pointer rounded-lg border border-line bg-canvas px-3.5 py-2.5 text-left text-sm text-ink transition-colors hover:border-accent/60 hover:bg-subtle"
                                    >
                                        {question}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                ) : (
                    <ol className="flex flex-col gap-5" aria-live="polite" aria-busy={busy}>
                        {messages.map((message) => {
                            const text = textOf(message);
                            if (message.role === "user") {
                                return (
                                    <li key={message.id} className="flex justify-end">
                                        <p className="max-w-[85%] rounded-2xl rounded-br-md bg-accent px-3.5 py-2.5 text-sm leading-[1.55] whitespace-pre-wrap text-white">
                                            <span className="sr-only">You: </span>
                                            {text}
                                        </p>
                                    </li>
                                );
                            }
                            if (!text) return null;
                            return (
                                <li key={message.id} className="text-sm leading-[1.65] text-ink">
                                    <span className="sr-only">Assistant: </span>
                                    <ChatMarkdown text={text} />
                                </li>
                            );
                        })}
                        {waitingForFirstToken && (
                            <li className="flex gap-1.5 py-1" aria-label="Thinking">
                                {[0, 1, 2].map((i) => (
                                    <span
                                        key={i}
                                        className="size-1.5 rounded-full bg-muted motion-safe:animate-pulse"
                                        style={{ animationDelay: `${i * 150}ms` }}
                                    />
                                ))}
                            </li>
                        )}
                    </ol>
                )}

                {error && (
                    <div role="alert" className="mt-5 flex flex-col gap-3 rounded-lg border border-line bg-subtle p-3.5 text-sm">
                        <p className="text-ink">{friendlyError(error)}</p>
                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={() => void regenerate()}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 py-1.5 text-xs hover:bg-canvas"
                            >
                                <RotateCcw size={12} /> Try again
                            </button>
                            {email && (
                                <a
                                    href={email.href}
                                    className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 py-1.5 text-xs hover:bg-canvas"
                                >
                                    <Mail size={12} /> Email {firstName}
                                </a>
                            )}
                        </div>
                    </div>
                )}
                <div ref={endRef} />
            </div>

            <form onSubmit={onSubmit} className="border-t border-line p-3 sm:p-4">
                <div className="flex items-end gap-2 rounded-xl border border-line bg-canvas p-1.5 pl-3.5 transition-colors focus-within:border-accent">
                    <label htmlFor="chat-input" className="sr-only">
                        Your question
                    </label>
                    <textarea
                        id="chat-input"
                        ref={inputRef}
                        rows={1}
                        value={input}
                        maxLength={CHAT_LIMITS.maxMessageChars}
                        onChange={(event) => setInput(event.target.value)}
                        onKeyDown={onKeyDown}
                        placeholder={`Ask about ${firstName}…`}
                        className="max-h-36 flex-1 resize-none bg-transparent py-2 text-sm text-ink outline-none placeholder:text-muted focus-visible:outline-none"
                    />
                    {busy ? (
                        <button
                            type="button"
                            onClick={() => stop()}
                            className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-line bg-surface text-ink hover:bg-subtle"
                            aria-label="Stop the answer"
                            title="Stop"
                        >
                            <Square size={14} fill="currentColor" />
                        </button>
                    ) : (
                        <button
                            type="submit"
                            disabled={!input.trim()}
                            className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-accent text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-40"
                            aria-label="Send"
                            title="Send (Enter)"
                        >
                            <ArrowUp size={18} />
                        </button>
                    )}
                </div>
                <p className="mt-2 px-1 text-[11px] text-muted">
                    AI can make mistakes. Enter to send, Shift + Enter for a new line.
                </p>
            </form>
        </dialog>
    );
}

/** The API sends visitor-friendly text for expected failures (rate limit, not set up). */
function friendlyError(error: Error): string {
    const message = error.message?.trim();
    const fromServer = message && message.length < 200 && !message.startsWith("{") && !/fetch/i.test(message);
    return fromServer ? message : "Sorry, the assistant couldn't answer just now. Please try again.";
}
