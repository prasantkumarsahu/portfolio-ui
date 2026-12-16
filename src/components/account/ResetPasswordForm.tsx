"use client";

import { Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { supabase } from "@/lib/supabase/client";
import Button from "../ui/Button";
import { useAuth } from "./AuthProvider";

/** Reached from the reset link in the email, which signs the visitor in for this step. */
export default function ResetPasswordForm() {
    const { ready, account } = useAuth();
    const [state, setState] = useState<"idle" | "saving" | "done">("idle");
    const [error, setError] = useState<string | null>(null);

    const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const password = String(form.get("password"));
        if (password !== form.get("confirm")) return setError("The passwords don't match.");
        setState("saving");
        setError(null);
        const { error } = await supabase().auth.updateUser({ password });
        if (error) {
            setError(error.message);
            setState("idle");
        } else setState("done");
    };

    if (!ready) return null;
    if (state === "done") return <p className="text-sm text-ink">Your password is updated, and you&apos;re signed in.</p>;
    if (!account) return <p className="text-sm text-muted">This link has expired. Ask for a new one from the sign-in dialog.</p>;

    const field = "h-11 w-full rounded-lg border border-line bg-canvas px-3 text-sm text-ink outline-none focus:border-accent";
    return (
        <form onSubmit={onSubmit} className="flex max-w-96 flex-col gap-3">
            <label className="flex flex-col gap-1.5 text-xs text-muted">
                New password
                <input name="password" type="password" required minLength={8} autoComplete="new-password" className={field} />
            </label>
            <label className="flex flex-col gap-1.5 text-xs text-muted">
                Repeat it
                <input name="confirm" type="password" required minLength={8} autoComplete="new-password" className={field} />
            </label>
            {error && (
                <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                    {error}
                </p>
            )}
            <Button type="submit" variant="primary" disabled={state === "saving"} className="self-start">
                {state === "saving" && <Loader2 size={16} className="animate-spin" />}
                Save password
            </Button>
        </form>
    );
}
