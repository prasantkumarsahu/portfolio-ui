import { Sparkles } from "lucide-react";
import Link from "next/link";
import { site } from "@/data/site";
import AccountMenu from "../account/AccountMenu";
import Button from "../ui/Button";
import Container from "../ui/Container";
import Nav from "./Nav";
import ThemeToggle from "./ThemeToggle";

export default function Header() {
    const year = new Date().getFullYear();

    return (
        <header
            data-header
            className="relative z-40 bg-canvas/85 backdrop-blur-md transition-[border-color,box-shadow] duration-300 md:sticky md:top-0 md:border-b md:border-transparent md:data-scrolled:border-line md:data-scrolled:shadow-[0_8px_24px_-16px_rgb(0_0_0/0.25)]"
        >
            {/* Reading progress, driven by scroll in CSS */}
            <div
                className="scroll-progress pointer-events-none absolute inset-x-0 bottom-0 hidden h-px bg-accent md:block"
                aria-hidden="true"
            />
            <Container className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-5 py-5 sm:gap-y-6 sm:py-6 min-[56rem]:flex min-[56rem]:justify-between min-[56rem]:gap-3 lg:gap-6">
                <Link href="/" className="flex items-baseline gap-3 whitespace-nowrap">
                    <span className="font-semibold text-ink">{site.name}</span>
                    <span className="hidden text-[11px] text-muted xl:inline">/ Portfolio</span>
                </Link>

                <Nav className="col-span-2 row-start-2" />

                <p className="row-start-3 text-xs whitespace-nowrap text-muted uppercase md:hidden">Portfolio / {year}</p>

                <div className="contents md:col-start-2 md:row-start-1 md:flex md:items-center md:gap-3">
                    <div className="col-start-2 row-start-1 flex items-center gap-2 justify-self-end">
                        <ThemeToggle />
                        <AccountMenu />
                    </div>
                    <Button
                        href="/contact"
                        data-chat-open
                        aria-haspopup="dialog"
                        className="col-start-2 row-start-3 justify-self-end"
                    >
                        Ask about me
                        <Sparkles
                            size={16}
                            className="transition-transform duration-300 group-hover/btn:scale-110 group-hover/btn:rotate-12"
                        />
                    </Button>
                </div>
            </Container>
        </header>
    );
}
