import type { UIMessage } from "ai";

// The conversation lasts for the browser tab, so it survives moving between pages.
const KEY = "ask-about-me:v1";

export function loadMessages(): UIMessage[] {
    try {
        const saved = JSON.parse(sessionStorage.getItem(KEY) ?? "[]");
        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}

export function saveMessages(messages: UIMessage[]) {
    try {
        if (messages.length) sessionStorage.setItem(KEY, JSON.stringify(messages));
        else sessionStorage.removeItem(KEY);
    } catch {
        // Storage full or blocked: the chat still works, it just won't persist
    }
}
