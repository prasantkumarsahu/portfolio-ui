import type { ReactNode } from "react";
import { cn } from "./cn";

export default function Eyebrow({ className, children }: { className?: string; children: ReactNode }) {
    return <p className={cn("text-[11px] font-medium uppercase text-muted", className)}>{children}</p>;
}
