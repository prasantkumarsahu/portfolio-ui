"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { bindChatTriggers } from "@/lib/chat/launcher";
import { initHeader, initReveal, initSpotlight } from "@/scripts/motion";

/** Scroll reveal, card spotlight, header state and chat buttons, set up again on each page. */
export default function PageEffects() {
    const pathname = usePathname();

    useEffect(() => {
        const unbindChat = bindChatTriggers();
        const stopHeader = initHeader();
        return () => {
            unbindChat();
            stopHeader();
        };
    }, []);

    useEffect(() => {
        initSpotlight();
        return initReveal();
    }, [pathname]);

    return null;
}
