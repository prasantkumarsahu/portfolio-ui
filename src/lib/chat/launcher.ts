/**
 * Opening the chat panel from anywhere on the page.
 *
 * Elements with [data-chat-open] open the panel (optionally asking [data-chat-question]).
 * They are links to /contact, so they still work before scripts load or without JS. The
 * panel is a React island that may hydrate after a click, so the request is also kept on
 * `window` for the panel to pick up when it mounts.
 */
export type ChatOpenRequest = { question?: string };

export const CHAT_OPEN_EVENT = "chat:open";

declare global {
    interface Window {
        __pendingChatOpen?: ChatOpenRequest;
    }
}

export function openChat(request: ChatOpenRequest = {}) {
    window.__pendingChatOpen = request;
    window.dispatchEvent(new CustomEvent<ChatOpenRequest>(CHAT_OPEN_EVENT, { detail: request }));
}

/** Calls `onOpen` for every open request, including one made before this was called. */
export function onChatOpen(onOpen: (request: ChatOpenRequest) => void): () => void {
    const take = () => {
        const request = window.__pendingChatOpen;
        if (!request) return;
        window.__pendingChatOpen = undefined;
        onOpen(request);
    };
    take();
    window.addEventListener(CHAT_OPEN_EVENT, take);
    return () => window.removeEventListener(CHAT_OPEN_EVENT, take);
}

export function bindChatTriggers(root: ParentNode = document) {
    root.addEventListener("click", (event) => {
        const mouse = event as MouseEvent;
        const trigger = (event.target as Element | null)?.closest<HTMLElement>("[data-chat-open]");
        if (!trigger || mouse.metaKey || mouse.ctrlKey || mouse.shiftKey || mouse.button !== 0) return;
        event.preventDefault();
        openChat({ question: trigger.dataset.chatQuestion });
    });
}
