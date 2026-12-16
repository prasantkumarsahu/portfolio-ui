"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { skillCategories } from "@/data/skills";
import { staggerIn } from "@/scripts/motion";
import Tag from "../ui/Tag";

const pad = (n: number) => String(n).padStart(2, "0");

/** Skill categories as accessible tabs (arrow keys move between them). */
export default function SkillTabs() {
    const [selected, setSelected] = useState(0);
    const tabs = useRef<Array<HTMLButtonElement | null>>([]);
    const panels = useRef<Array<HTMLDivElement | null>>([]);

    const select = (i: number) => {
        if (i === selected) return;
        setSelected(i);
        // Chips of the newly shown panel cascade in once it renders
        requestAnimationFrame(() => {
            const panel = panels.current[i];
            if (panel) staggerIn(panel.querySelectorAll("li"), 25);
        });
    };

    const onKeyDown = (event: KeyboardEvent, i: number) => {
        const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
        if (!step) return;
        const next = (i + step + skillCategories.length) % skillCategories.length;
        select(next);
        tabs.current[next]?.focus();
    };

    return (
        <div className="flex flex-col gap-6" data-reveal style={{ "--reveal-i": 1 } as React.CSSProperties}>
            <div role="tablist" aria-label="Skill categories" className="flex gap-6 overflow-x-auto border-b border-line">
                {skillCategories.map((category, i) => (
                    <button
                        key={category.id}
                        ref={(el) => {
                            tabs.current[i] = el;
                        }}
                        type="button"
                        role="tab"
                        id={`tab-${category.id}`}
                        aria-controls={`panel-${category.id}`}
                        aria-selected={i === selected}
                        tabIndex={i === selected ? 0 : -1}
                        onClick={() => select(i)}
                        onKeyDown={(event) => onKeyDown(event, i)}
                        className="-mb-px flex h-12 shrink-0 cursor-pointer items-center gap-2 border-b-2 border-transparent px-2 text-sm whitespace-nowrap text-muted transition-[color,border-color] duration-300 hover:text-ink aria-selected:border-accent aria-selected:font-medium aria-selected:text-accent-ink"
                    >
                        {category.name}
                        <span className="text-[10px] font-normal">{pad(category.skills.length)}</span>
                    </button>
                ))}
            </div>

            {skillCategories.map((category, i) => (
                <div
                    key={category.id}
                    ref={(el) => {
                        panels.current[i] = el;
                    }}
                    role="tabpanel"
                    id={`panel-${category.id}`}
                    aria-labelledby={`tab-${category.id}`}
                    hidden={i !== selected}
                    className="flex flex-col gap-6"
                >
                    <ul className="flex flex-wrap gap-3">
                        {category.skills.map((skill) => (
                            <li key={skill}>
                                <Tag>{skill}</Tag>
                            </li>
                        ))}
                    </ul>
                    <p className="text-xs text-muted">
                        {category.name} / {category.skills.length} skills
                    </p>
                </div>
            ))}
        </div>
    );
}
