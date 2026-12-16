import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import Eyebrow from "@/components/ui/Eyebrow";
import { site } from "@/data/site";

export const metadata: Metadata = {
    title: { absolute: `Page not found · ${site.name}` },
    robots: { index: false, follow: true },
};

export default function NotFound() {
    return (
        <section aria-labelledby="not-found-title">
            <Container className="flex flex-col items-start gap-6 py-24 lg:py-32">
                <Eyebrow>404 / Not found</Eyebrow>
                <h1 id="not-found-title" className="text-[40px] leading-[1.08] font-medium text-ink lg:text-[64px]">
                    This page doesn’t exist.
                </h1>
                <p className="max-w-162.5 text-[17px] leading-[1.65] text-muted">The link may be broken or the page may have moved.</p>
                <Button href="/" variant="primary" size="lg">
                    <ArrowLeft size={16} /> Back to home
                </Button>
            </Container>
        </section>
    );
}
