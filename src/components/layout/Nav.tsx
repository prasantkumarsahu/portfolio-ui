"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { navLinks, navPages } from "@/data/site";
import KalingaLogo from "../ui/KalingaLogo";

const underline =
    "relative py-1 transition-colors duration-300 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-300 after:ease-out hover:text-ink hover:after:scale-x-100";

export default function Nav({ className }: { className?: string }) {
    const path = usePathname().replace(/\/$/, "");
    const isCurrent = (href: string) => path === href || path.startsWith(`${href}/`) ||
        (href === "/blogs" && ["/community", "/author", "/dashboard"].includes("/" + path.split("/")[1]));

    return (
        <nav aria-label="Main" className={className}>
            <ul className="grid grid-cols-3 gap-3 text-sm text-muted sm:flex sm:flex-wrap sm:justify-between min-[56rem]:justify-start min-[56rem]:text-[13px] lg:text-sm lg:gap-4 xl:gap-8">
                {navPages.map((page) => (
                    <li key={page.href}>
                        <Link
                            href={page.href}
                            aria-current={isCurrent(page.href) ? "page" : undefined}
                            className={`${underline} inline-block aria-current:text-ink aria-current:after:scale-x-100`}
                        >
                            {page.name}
                        </Link>
                    </li>
                ))}
                {navLinks.map((link) => (
                    <li key={link.href}>
                        <a
                            href={link.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`${underline} group/ext inline-flex items-center gap-1.5`}
                        >
                            <KalingaLogo size={14} />
                            {link.name}
                            <ArrowUpRight
                                size={12}
                                className="hidden transition-transform duration-300 group-hover/ext:translate-x-0.5 group-hover/ext:-translate-y-0.5 sm:block"
                                aria-hidden="true"
                            />
                            <span className="sr-only">: {link.label} (opens in a new tab)</span>
                        </a>
                    </li>
                ))}
            </ul>
        </nav>
    );
}
