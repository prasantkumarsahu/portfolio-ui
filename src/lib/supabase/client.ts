import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** Whether visitor sign-in is configured for this build. */
export const authEnabled = Boolean(url && key);

let client: SupabaseClient | undefined;

/**
 * The browser's Supabase client, used only to sign visitors in. Data goes through the API.
 * Sessions are kept in cookies and refreshed by the client itself; the pages stay static.
 */
export function supabase(): SupabaseClient {
    if (!url || !key) throw new Error("Supabase is not configured");
    client ??= createBrowserClient(url, key);
    return client;
}
