"use client";

import { CheckCircle2, Loader2, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { api } from "@/lib/api";
import { useAuth } from "../account/AuthProvider";
import Button from "../ui/Button";

const field =
    "w-full rounded-lg border border-line bg-canvas px-3 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-accent";

/** Sends a message to the site owner's inbox through the API. */
export default function ContactForm() {
    const { account, token } = useAuth();
    const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
    const [error, setError] = useState<string | null>(null);

    const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        setState("sending");
        setError(null);
        try {
            await api("/contact", {
                method: "POST",
                token: await token(),
                body: JSON.stringify({
                    name: form.get("name"),
                    email: form.get("email"),
                    message: form.get("message"),
                    website: form.get("website"),
                }),
            });
            setState("sent");
        } catch (caught) {
            setError(caught instanceof Error ? caught.message : String(caught));
            setState("idle");
        }
    };

    if (state === "sent") {
        return (
            <div role="status" className="flex flex-col items-start gap-3 rounded-xl border border-line bg-surface p-6">
                <CheckCircle2 size={22} className="text-emerald-500" />
                <p className="text-base font-medium text-ink">Thanks, your message is on its way.</p>
                <p className="text-sm text-muted">I read every message and usually reply within a day or two.</p>
                <Button onClick={() => setState("idle")}>Send another</Button>
            </div>
        );
    }

    return (
        <form onSubmit={onSubmit} className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-6" aria-labelledby="contact-form-title">
            <p id="contact-form-title" className="text-[10px] text-muted uppercase">
                Send a message
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
                <label className="flex flex-col gap-1.5 text-xs text-muted">
                    Name
                    <input name="name" required maxLength={100} autoComplete="name" defaultValue={account?.name ?? ""} key={`n-${account?.id}`} className={`${field} h-11`} />
                </label>
                <label className="flex flex-col gap-1.5 text-xs text-muted">
                    Email
                    <input name="email" type="email" required autoComplete="email" defaultValue={account?.email ?? ""} key={`e-${account?.id}`} className={`${field} h-11`} />
                </label>
            </div>
            <label className="flex flex-col gap-1.5 text-xs text-muted">
                Message
                <textarea name="message" required minLength={10} maxLength={5000} rows={5} className={`${field} resize-y py-2.5`} />
            </label>
            {/* Hidden from people; bots that fill it in are ignored */}
            <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] size-px opacity-0" />
            {error && (
                <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                    {error}
                </p>
            )}
            <Button type="submit" variant="primary" size="lg" disabled={state === "sending"} className="self-start">
                {state === "sending" ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                Send message
            </Button>
        </form>
    );
}
