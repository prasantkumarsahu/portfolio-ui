"use client";

import type { Session } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api } from "@/lib/api";
import { authEnabled, supabase } from "@/lib/supabase/client";

export interface Account {
    id: string;
    email: string | null;
    name: string;
    avatar: string | null;
    is_admin: boolean;
}

interface Auth {
    /** False until the saved session has been read, so UI doesn't flash "Sign in" */
    ready: boolean;
    enabled: boolean;
    account: Account | null;
    /** A current access token for API calls (refreshed when needed), or null */
    token: () => Promise<string | null>;
    signOut: () => Promise<void>;
    /** Opens the sign-in dialog, optionally explaining why */
    openSignIn: (reason?: string) => void;
    signInRequest: { open: boolean; reason?: string };
    closeSignIn: () => void;
}

const AuthContext = createContext<Auth | null>(null);

export function useAuth(): Auth {
    const auth = useContext(AuthContext);
    if (!auth) throw new Error("useAuth must be used inside <AuthProvider>");
    return auth;
}

/** Account details from a session, before the API confirms them (and whether they're the owner). */
function fromSession(session: Session): Account {
    const meta = session.user.user_metadata ?? {};
    const email = session.user.email ?? null;
    return {
        id: session.user.id,
        email,
        name: meta.full_name || meta.name || meta.user_name || email?.split("@")[0] || "Visitor",
        avatar: meta.avatar_url || meta.picture || null,
        is_admin: false,
    };
}

export default function AuthProvider({ children }: { children: ReactNode }) {
    const router = useRouter();
    const [ready, setReady] = useState(!authEnabled);
    const [session, setSession] = useState<Session | null>(null);
    const [account, setAccount] = useState<Account | null>(null);
    const [signInRequest, setSignInRequest] = useState<{ open: boolean; reason?: string }>({ open: false });

    useEffect(() => {
        if (!authEnabled) return;
        const client = supabase();
        // Also completes a GitHub or Google sign-in when the page loads with ?code=
        client.auth.getSession().then(({ data }) => {
            setSession(data.session);
            setReady(true);
        });
        const { data } = client.auth.onAuthStateChange((event, next) => {
            setSession(next);
            setReady(true);
            if (event === "PASSWORD_RECOVERY") router.push("/account/reset");
        });
        return () => data.subscription.unsubscribe();
    }, [router]);

    // Who the API says this is (including owner rights), whenever the user changes
    const userId = session?.user.id;
    useEffect(() => {
        if (!session) {
            setAccount(null);
            return;
        }
        setAccount((current) => (current?.id === session.user.id ? current : fromSession(session)));
        let cancelled = false;
        api<Account>("/me", { token: session.access_token })
            .then((me) => !cancelled && setAccount(me))
            .catch(() => {
                // API unreachable: keep the details from the session
            });
        return () => {
            cancelled = true;
        };
        // Only when the signed-in user changes, not on every token refresh
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [userId]);

    const token = useCallback(async () => {
        if (!authEnabled) return null;
        const { data } = await supabase().auth.getSession();
        return data.session?.access_token ?? null;
    }, []);

    const signOut = useCallback(async () => {
        if (authEnabled) await supabase().auth.signOut();
    }, []);

    const openSignIn = useCallback((reason?: string) => setSignInRequest({ open: true, reason }), []);
    const closeSignIn = useCallback(() => setSignInRequest({ open: false }), []);

    const value = useMemo<Auth>(
        () => ({ ready, enabled: authEnabled, account, token, signOut, openSignIn, signInRequest, closeSignIn }),
        [ready, account, token, signOut, openSignIn, signInRequest, closeSignIn],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
