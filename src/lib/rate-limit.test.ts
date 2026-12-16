import { describe, expect, it } from "vitest";
import { RateLimiter } from "./rate-limit";

const clock = (start = 0) => {
    let now = start;
    return { now: () => now, advance: (ms: number) => (now += ms) };
};

describe("RateLimiter", () => {
    it("allows requests up to the limit, then blocks with a retry time", () => {
        const time = clock();
        const limiter = new RateLimiter([{ limit: 2, windowMs: 60_000 }], time.now);

        expect(limiter.check("a").allowed).toBe(true);
        expect(limiter.check("a").allowed).toBe(true);
        time.advance(15_000);
        expect(limiter.check("a")).toEqual({ allowed: false, retryAfterSeconds: 45 });
    });

    it("counts each key separately", () => {
        const limiter = new RateLimiter([{ limit: 1, windowMs: 60_000 }], clock().now);

        expect(limiter.check("a").allowed).toBe(true);
        expect(limiter.check("b").allowed).toBe(true);
        expect(limiter.check("a").allowed).toBe(false);
    });

    it("allows again once the window has passed", () => {
        const time = clock();
        const limiter = new RateLimiter([{ limit: 1, windowMs: 1_000 }], time.now);

        limiter.check("a");
        expect(limiter.check("a").allowed).toBe(false);
        time.advance(1_000);
        expect(limiter.check("a").allowed).toBe(true);
    });

    it("applies every rule: the longer window still blocks after the short one resets", () => {
        const time = clock();
        const limiter = new RateLimiter(
            [
                { limit: 2, windowMs: 1_000 },
                { limit: 3, windowMs: 10_000 },
            ],
            time.now,
        );

        limiter.check("a");
        limiter.check("a");
        time.advance(1_000);
        expect(limiter.check("a").allowed).toBe(true);
        expect(limiter.check("a")).toEqual({ allowed: false, retryAfterSeconds: 9 });
    });

    it("does not count blocked requests", () => {
        const time = clock();
        const limiter = new RateLimiter([{ limit: 1, windowMs: 1_000 }], time.now);

        limiter.check("a");
        limiter.check("a");
        limiter.check("a");
        time.advance(1_000);
        expect(limiter.check("a").allowed).toBe(true);
    });

    it("forgets the oldest keys past its size bound", () => {
        const limiter = new RateLimiter([{ limit: 1, windowMs: 60_000 }], clock().now, 2);

        limiter.check("a");
        limiter.check("b");
        limiter.check("c"); // evicts "a"
        expect(limiter.check("a").allowed).toBe(true);
        expect(limiter.check("c").allowed).toBe(false);
    });
});
