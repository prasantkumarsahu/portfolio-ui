import type { ReactNode } from "react";
import { cn } from "./cn";

export default function Tag({ className, children }: { className?: string; children: ReactNode }) {
    return (
        <span
            className={cn(
                "inline-flex items-center rounded-md border border-line bg-subtle px-2.5 py-1.5 text-xs leading-none whitespace-nowrap text-muted",
                className,
            )}
        >
            {children}
        </span>
    );
}
