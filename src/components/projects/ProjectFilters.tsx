"use client";

import { useState } from "react";
import { staggerIn } from "@/scripts/motion";
import { cn } from "../ui/cn";

const chip =
    "inline-flex cursor-pointer items-center rounded-md border px-2.5 py-1.5 text-xs leading-none transition-[color,background-color,border-color,transform] duration-200";

/**
 * Filter chips for the project grid. The cards are server-rendered; filtering hides the
 * ones that don't match (each card lists its filters in data-filters).
 */
export default function ProjectFilters({ filters, total }: { filters: string[]; total: number }) {
    const [active, setActive] = useState("all");
    const [count, setCount] = useState(total);

    const select = (value: string) => {
        setActive(value);
        const shown: HTMLElement[] = [];
        document.querySelectorAll<HTMLElement>("[data-project]").forEach((card) => {
            const match = value === "all" || card.dataset.filters!.split(",").includes(value);
            card.hidden = !match;
            if (match) shown.push(card);
        });
        staggerIn(shown, 70);
        setCount(shown.length);
    };

    const options = [{ label: "All projects", value: "all" }, ...filters.map((f) => ({ label: f, value: f }))];

    return (
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter projects">
            {options.map((option) => (
                <button
                    key={option.value}
                    type="button"
                    aria-pressed={active === option.value}
                    onClick={() => select(option.value)}
                    className={cn(
                        chip,
                        "border-line bg-subtle text-muted hover:border-muted/40 hover:text-ink active:scale-95",
                        "aria-pressed:border-accent aria-pressed:bg-surface aria-pressed:text-accent-ink",
                    )}
                >
                    {option.label}
                </button>
            ))}
            <span className="ml-1 text-xs text-muted" aria-live="polite">
                {count} {count === 1 ? "project" : "projects"}
            </span>
        </div>
    );
}
