"use client";

import type { Provider } from "@supabase/supabase-js";
import { Loader2, Mail, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { supabase } from "@/lib/supabase/client";
import BrandIcon from "../ui/BrandIcon";
import Button from "../ui/Button";
import { useAuth } from "./AuthProvider";

type Mode = "sign-in" | "sign-up" | "reset";

const titles: Record<Mode, string> = {
    "sign-in": "Sign in",
    "sign-up": "Create an account",
    reset: "Reset your password",
};

const field =
    "h-11 w-full rounded-lg border border-line bg-canvas px-3 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-accent";

function GoogleIcon() {
    return (
        <svg viewBox="0 0 24 24" width={16} height={16} aria-hidden="true">
            <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8Z" />
            <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3a7.2 7.2 0 0 1-10.7-3.8h-4v3.1A12 12 0 0 0 12 24Z" />
            <path fill="#FBBC05" d="M5.4 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1Z" />
            <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.4 6.6l4 3.1A7.2 7.2 0 0 1 12 4.8Z" />
        </svg>
    );
}

/** Sign in with GitHub, Google, or email and password. Opened through useAuth().openSignIn(). */
export default function SignInDialog() {
    const { signInRequest, closeSignIn, account } = useAuth();
    const dialogRef = useRef<HTMLDialogElement>(null);
    const [mode, setMode] = useState<Mode>("sign-in");
    const [busy, setBusy] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [notice, setNotice] = useState<string | null>(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        if (signInRequest.open && !dialog.open) {
            setMode("sign-in");
            setError(null);
            setNotice(null);
            dialog.showModal();
        } else if (!signInRequest.open && dialog.open) dialog.close();
    }, [signInRequest.open]);

    // Close once signed in (email and password; OAuth leaves the page)
    useEffect(() => {
        if (account && signInRequest.open) closeSignIn();
    }, [account, signInRequest.open, closeSignIn]);

    const here = () => window.location.href.split("#")[0];

    const withProvider = async (provider: Provider) => {
        setError(null);
        setBusy(provider);
        const { error } = await supabase().auth.signInWithOAuth({ provider, options: { redirectTo: here() } });
        if (error) {
            setError(error.message);
            setBusy(null);
        }
    };

    const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const email = String(form.get("email") ?? "").trim();
        const password = String(form.get("password") ?? "");
        const name = String(form.get("name") ?? "").trim();
        setError(null);
        setNotice(null);
        setBusy("email");
        const auth = supabase().auth;
        try {
            if (mode === "sign-in") {
                const { error } = await auth.signInWithPassword({ email, password });
                if (error) throw error;
            } else if (mode === "sign-up") {
                const { data, error } = await auth.signUp({
                    email,
                    password,
                    options: { emailRedirectTo: here(), data: { full_name: name } },
                });
                if (error) throw error;
                if (!data.session) setNotice(`Almost there: open the link we sent to ${email} to confirm your account.`);
            } else {
                const { error } = await auth.resetPasswordForEmail(email, {
                    redirectTo: `${window.location.origin}/account/reset`,
                });
                if (error) throw error;
                setNotice(`If an account exists for ${email}, a link to set a new password is on its way.`);
            }
        } catch (caught) {
            setError(caught instanceof Error ? caught.message : "Something went wrong. Please try again.");
        } finally {
            setBusy(null);
        }
    };

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="sign-in-title"
            onClose={closeSignIn}
            onClick={(event) => event.target === event.currentTarget && closeSignIn()}
            className="m-auto w-[min(92vw,400px)] max-w-none rounded-xl border border-line bg-surface p-0 text-ink shadow-[0_32px_80px_-24px_rgb(0_0_0/0.5)] backdrop:bg-black/60 backdrop:backdrop-blur-sm"
        >
            <div className="flex flex-col gap-5 p-6">
                <header className="flex items-start justify-between gap-4">
                    <div className="flex flex-col gap-1">
                        <h2 id="sign-in-title" className="text-lg font-medium">
                            {titles[mode]}
                        </h2>
                        <p className="text-sm text-muted">
                            {signInRequest.reason ?? "Like and comment on posts, and keep your chats with the assistant."}
                        </p>
                    </div>
                    <Button size="icon" className="size-8 shrink-0" aria-label="Close" onClick={closeSignIn}>
                        <X size={16} />
                    </Button>
                </header>

                {mode !== "reset" && (
                    <>
                        <div className="grid gap-2">
                            <Button onClick={() => withProvider("github")} disabled={busy !== null} className="w-full">
                                {busy === "github" ? <Loader2 size={16} className="animate-spin" /> : <BrandIcon name="github" size={16} />}
                                Continue with GitHub
                            </Button>
                            <Button onClick={() => withProvider("google")} disabled={busy !== null} className="w-full">
                                {busy === "google" ? <Loader2 size={16} className="animate-spin" /> : <GoogleIcon />}
                                Continue with Google
                            </Button>
                        </div>
                        <p className="flex items-center gap-3 text-[11px] text-muted uppercase before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
                            or with email
                        </p>
                    </>
                )}

                <form onSubmit={onSubmit} className="flex flex-col gap-3">
                    {mode === "sign-up" && (
                        <label className="flex flex-col gap-1.5 text-xs text-muted">
                            Name
                            <input name="name" required maxLength={100} autoComplete="name" className={field} />
                        </label>
                    )}
                    <label className="flex flex-col gap-1.5 text-xs text-muted">
                        Email
                        <input name="email" type="email" required autoComplete="email" className={field} />
                    </label>
                    {mode !== "reset" && (
                        <label className="flex flex-col gap-1.5 text-xs text-muted">
                            Password
                            <input
                                name="password"
                                type="password"
                                required
                                minLength={8}
                                autoComplete={mode === "sign-up" ? "new-password" : "current-password"}
                                className={field}
                            />
                        </label>
                    )}

                    {error && (
                        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                            {error}
                        </p>
                    )}
                    {notice && (
                        <p role="status" className="text-sm text-ink">
                            {notice}
                        </p>
                    )}

                    <Button type="submit" variant="primary" disabled={busy !== null} className="mt-1 w-full">
                        {busy === "email" ? <Loader2 size={16} className="animate-spin" /> : <Mail size={16} />}
                        {mode === "sign-in" ? "Sign in" : mode === "sign-up" ? "Create account" : "Send reset link"}
                    </Button>
                </form>

                <p className="flex flex-wrap justify-between gap-2 text-sm text-muted">
                    {mode === "sign-in" ? (
                        <>
                            <button type="button" className="cursor-pointer text-accent-ink hover:underline" onClick={() => setMode("sign-up")}>
                                Create an account
                            </button>
                            <button type="button" className="cursor-pointer hover:text-ink hover:underline" onClick={() => setMode("reset")}>
                                Forgot password?
                            </button>
                        </>
                    ) : (
                        <button type="button" className="cursor-pointer text-accent-ink hover:underline" onClick={() => setMode("sign-in")}>
                            Back to sign in
                        </button>
                    )}
                </p>
            </div>
        </dialog>
    );
}
