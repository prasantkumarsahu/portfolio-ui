import { ArrowUp } from "lucide-react";
import { site } from "@/data/site";
import Container from "../ui/Container";

export default function Footer() {
    return (
        <footer>
            <Container>
                <div className="flex flex-col gap-3 border-t border-line pt-6 pb-8 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
                    <p>
                        &copy; {new Date().getFullYear()} {site.name}
                    </p>
                    <p>{site.colophon}</p>
                    <a href="#top" className="group inline-flex items-center gap-1 text-accent-ink hover:underline">
                        Back to top
                        <ArrowUp size={12} className="transition-transform duration-300 group-hover:-translate-y-0.5" />
                    </a>
                </div>
            </Container>
        </footer>
    );
}
