import { ArrowUp, ArrowUpRight } from "lucide-react";
import { contactChannels, site } from "@/data/site";
import Container from "../ui/Container";

export default function Footer() {
    return (
        <footer className={`border-t border-line bg-subtle/50 ${process.env.NODE_ENV === "development" ? "pb-6" : ""}`}>
            <Container className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-5 py-8 text-sm sm:flex sm:gap-8">
                <div className="sm:mr-auto">
                    <p className="font-medium tracking-tight">
                        &copy; {new Date().getFullYear()} {site.name}
                    </p>
                    <p className="mt-1 text-[13px] text-muted">{site.colophon}</p>
                </div>
                <nav aria-label="Contact links" className="col-span-2 row-start-2 flex flex-wrap gap-x-5 gap-y-3">
                    {contactChannels.map(({ label, href }) => (
                        <a
                            key={href}
                            href={href}
                            className="inline-flex items-center gap-1 text-muted transition-colors hover:text-accent-ink"
                        >
                            {label}
                            <ArrowUpRight size={13} aria-hidden="true" />
                        </a>
                    ))}
                </nav>
                <a
                    href="#top"
                    aria-label="Back to top"
                    title="Back to top"
                    className="grid size-10 shrink-0 place-items-center rounded-full border border-line bg-surface transition-colors hover:border-accent hover:text-accent-ink"
                >
                    <ArrowUp size={17} aria-hidden="true" />
                </a>
            </Container>
        </footer>
    );
}
