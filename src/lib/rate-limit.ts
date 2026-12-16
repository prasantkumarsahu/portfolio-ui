/**
 * Fixed-window rate limiter kept in memory.
 *
 * On Vercel each warm function instance keeps its own counts, so this is a best-effort
 * guard against bursts from one visitor, not a global quota. The model provider's own
 * quota (or spend limit) is the real ceiling; for a shared limit, swap this for a store
 * such as Upstash Redis behind the same `check` signature.
 */
export type RateLimitRule = { limit: number; windowMs: number };

export type RateLimitResult = { allowed: true } | { allowed: false; retryAfterSeconds: number };

export class RateLimiter {
    private readonly hits = new Map<string, { windowStart: number; count: number }[]>();

    constructor(
        private readonly rules: RateLimitRule[],
        private readonly now: () => number = Date.now,
        /** Keys kept before the oldest are dropped, so memory stays bounded */
        private readonly maxKeys = 5_000,
    ) {}

    check(key: string): RateLimitResult {
        const now = this.now();
        const windows =
            this.hits.get(key) ?? this.rules.map(() => ({ windowStart: now, count: 0 }));

        // Reset any window that has expired
        windows.forEach((window, i) => {
            if (now - window.windowStart >= this.rules[i].windowMs) {
                window.windowStart = now;
                window.count = 0;
            }
        });

        const blocked = this.rules
            .map((rule, i) => ({ rule, window: windows[i] }))
            .filter(({ rule, window }) => window.count >= rule.limit);

        if (blocked.length) {
            const retryAfterMs = Math.max(
                ...blocked.map(({ rule, window }) => window.windowStart + rule.windowMs - now),
            );
            return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil(retryAfterMs / 1000)) };
        }

        windows.forEach((window) => window.count++);
        this.hits.delete(key);
        this.hits.set(key, windows);
        if (this.hits.size > this.maxKeys) this.hits.delete(this.hits.keys().next().value!);
        return { allowed: true };
    }
}
