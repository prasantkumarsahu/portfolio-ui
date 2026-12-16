"use client";

import { Inbox, LogOut, UserRound } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Button from "../ui/Button";
import Avatar from "./Avatar";
import { useAuth } from "./AuthProvider";
import SignInDialog from "./SignInDialog";

const item =
    "flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm text-ink transition-colors hover:bg-subtle";

/** "Sign in" for visitors; the account and its menu once signed in. */
export default function AccountMenu() {
    const { enabled, ready, account, openSignIn, signOut } = useAuth();
    const [open, setOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);

    // Close the menu on an outside click or Escape
    useEffect(() => {
        if (!open) return;
        const onPointer = (event: PointerEvent) => {
            if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
        };
        const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
        document.addEventListener("pointerdown", onPointer);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("pointerdown", onPointer);
            document.removeEventListener("keydown", onKey);
        };
    }, [open]);

    if (!enabled) return null;

    return (
        <div ref={rootRef} className="relative">
            {!account ? (
                <Button
                    size="icon"
                    className="md:w-auto md:px-3"
                    onClick={() => openSignIn()}
                    disabled={!ready}
                    aria-label="Sign in"
                >
                    <UserRound size={18} />
                    <span className="hidden md:inline">Sign in</span>
                </Button>
            ) : (
                <>
                    <button
                        type="button"
                        aria-haspopup="menu"
                        aria-expanded={open}
                        aria-label={`Account: ${account.name}`}
                        onClick={() => setOpen((o) => !o)}
                        className="flex size-10 cursor-pointer items-center justify-center rounded-lg border border-line bg-canvas transition-colors hover:bg-subtle"
                    >
                        <Avatar name={account.name} src={account.avatar} className="size-7" />
                    </button>
                    {open && (
                        <div
                            role="menu"
                            className="absolute top-12 right-0 z-50 flex w-60 flex-col gap-1 rounded-xl border border-line bg-surface p-1.5 shadow-[0_16px_40px_-16px_rgb(0_0_0/0.35)]"
                        >
                            <div className="flex flex-col px-2.5 py-2">
                                <span className="truncate text-sm font-medium text-ink">{account.name}</span>
                                {account.email && <span className="truncate text-xs text-muted">{account.email}</span>}
                            </div>
                            <hr className="border-line" />
                            {account.is_admin && (
                                <Link role="menuitem" href="/inbox" className={item} onClick={() => setOpen(false)}>
                                    <Inbox size={16} className="text-muted" /> Inbox
                                </Link>
                            )}
                            <button
                                role="menuitem"
                                type="button"
                                className={item}
                                onClick={() => {
                                    setOpen(false);
                                    void signOut();
                                }}
                            >
                                <LogOut size={16} className="text-muted" /> Sign out
                            </button>
                        </div>
                    )}
                </>
            )}
            <SignInDialog />
        </div>
    );
}
