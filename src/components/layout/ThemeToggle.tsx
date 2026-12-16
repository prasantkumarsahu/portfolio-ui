"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import Button from "../ui/Button";

export default function ThemeToggle() {
    // The theme is set before paint by the script in app/layout.tsx; read it after hydration
    const [dark, setDark] = useState<boolean | null>(null);
    useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);

    const toggle = () => {
        const next = document.documentElement.classList.toggle("dark");
        try {
            localStorage.setItem("theme", next ? "dark" : "light");
        } catch {}
        setDark(next);
    };

    const onClick = () => {
        // Cross-fade the whole page between themes where supported
        const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (document.startViewTransition && !reduced) {
            // The browser may skip the cross-fade (hidden tab, rapid clicks); the theme
            // still switches, so the rejected `ready` promise is safe to ignore
            document.startViewTransition(toggle).ready.catch(() => {});
        } else {
            toggle();
        }
    };

    return (
        <Button size="icon" aria-label="Toggle dark mode" aria-pressed={dark ?? undefined} onClick={onClick}>
            <Moon size={18} className="transition-transform duration-500 group-hover/btn:-rotate-12 dark:hidden" />
            <Sun size={18} className="hidden transition-transform duration-500 group-hover/btn:rotate-45 dark:block" />
        </Button>
    );
}
