"use client";

import { Mail } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api";
import Button from "../ui/Button";
import { cn } from "../ui/cn";
import { useAuth } from "./AuthProvider";

interface Message {
    id: string;
    name: string;
    email: string;
    body: string;
    signed_in: boolean;
    created_at: string;
    read_at: string | null;
}

const when = (iso: string) =>
    new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

/** The contact inbox. The API decides who may read it; this only shows what it returns. */
export default function InboxView() {
    const { ready, account, token, openSignIn } = useAuth();
    const [messages, setMessages] = useState<Message[] | null>(null);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        try {
            setMessages(await api<Message[]>("/admin/messages", { token: await token() }));
            setError(null);
        } catch (caught) {
            setError(caught instanceof Error ? caught.message : String(caught));
        }
    }, [token]);

    useEffect(() => {
        if (ready && account) void load();
    }, [ready, account, load]);

    const markRead = async (id: string) => {
        await api(`/admin/messages/${id}/read`, { method: "POST", token: await token() });
        setMessages((current) => current?.map((m) => (m.id === id ? { ...m, read_at: new Date().toISOString() } : m)) ?? null);
    };

    if (!ready) return null;
    if (!account) {
        return (
            <div className="flex flex-col items-start gap-3">
                <p className="text-sm text-muted">Sign in with the owner&apos;s account to read messages.</p>
                <Button variant="primary" onClick={() => openSignIn()}>
                    Sign in
                </Button>
            </div>
        );
    }
    if (error) return <p className="text-sm text-muted">{error}</p>;
    if (!messages) return <p className="text-sm text-muted">Loading…</p>;
    if (!messages.length) return <p className="text-sm text-muted">No messages yet.</p>;

    return (
        <ol className="flex flex-col gap-4">
            {messages.map((m) => (
                <li key={m.id} className={cn("flex flex-col gap-3 rounded-xl border bg-surface p-5", m.read_at ? "border-line" : "border-accent/60")}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="text-sm">
                            <span className="font-medium text-ink">{m.name}</span>{" "}
                            <a href={`mailto:${m.email}`} className="text-accent-ink hover:underline">
                                {m.email}
                            </a>
                            {m.signed_in && <span className="ml-2 text-[10px] text-muted uppercase">Signed in</span>}
                        </p>
                        <time dateTime={m.created_at} className="text-xs text-muted">
                            {when(m.created_at)}
                        </time>
                    </div>
                    <p className="text-[15px] leading-[1.65] break-words whitespace-pre-line text-ink">{m.body}</p>
                    <div className="flex gap-2">
                        <Button href={`mailto:${m.email}?subject=${encodeURIComponent("Re: your message on my portfolio")}`} onClick={() => !m.read_at && void markRead(m.id)}>
                            <Mail size={16} /> Reply
                        </Button>
                        {!m.read_at && <Button onClick={() => void markRead(m.id)}>Mark as read</Button>}
                    </div>
                </li>
            ))}
        </ol>
    );
}
