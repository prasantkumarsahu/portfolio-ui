"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** A horizontal scroller that opens at its end, like GitHub's graph on narrow screens. */
export default function ScrollToEnd({ className, children }: { className?: string; children: ReactNode }) {
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (ref.current) ref.current.scrollLeft = ref.current.scrollWidth;
    }, []);
    return (
        <div ref={ref} className={className}>
            {children}
        </div>
    );
}
