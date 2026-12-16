import { ArrowRight, Download, FileText, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import dotRow from "@/assets/dot-row.svg";
import profile from "@/assets/profile.jpg";
import { availability, site } from "@/data/site";
import Button from "../ui/Button";
import Container from "../ui/Container";

export default function Hero() {
    return (
        <section aria-labelledby="hero-title" className="relative overflow-hidden">
            <Container className="relative flex flex-col gap-10 pt-12 pb-14 lg:pt-22">
                {/* Decorative dot texture: the Figma asset used as a mask so it follows the theme.
                    Rows drift in alternating directions with a staggered brightness wave; the
                    container's edge fade hides dots entering and leaving. */}
                <div
                    className="pointer-events-none absolute -top-3 right-6 flex w-40 flex-col gap-6 opacity-70 mask-[linear-gradient(to_right,transparent,black_18%,black_82%,transparent)] motion-safe:animate-fade-up sm:w-65.5 lg:top-16 lg:right-6"
                    style={{ animationDelay: "300ms" }}
                    aria-hidden="true"
                >
                    {Array.from({ length: 10 }, (_, row) => (
                        <div
                            key={row}
                            className="h-0.5 w-full bg-dot motion-safe:animate-dots"
                            style={{
                                mask: `url(${dotRow.src}) 0 0 / 262px 2px repeat-x`,
                                WebkitMask: `url(${dotRow.src}) 0 0 / 262px 2px repeat-x`,
                                animationDirection: `${row % 2 ? "reverse" : "normal"}, normal`,
                                animationDelay: `${-row * 1.7}s, ${-row * 0.9}s`,
                            }}
                        />
                    ))}
                </div>

                <div className="relative grid gap-10 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-10 lg:gap-16">
                    <div className="flex flex-col gap-10">
                        <div className="relative flex flex-wrap items-center gap-x-5 gap-y-3 motion-safe:animate-fade-up">
                            <p className="flex items-center gap-2 text-[11px] font-medium text-muted uppercase">
                                <span className="relative flex size-1.5 shrink-0">
                                    <span className="absolute inset-0 rounded-full bg-ink opacity-40 motion-safe:animate-ping" />
                                    <span className="relative size-1.5 rounded-full bg-ink" />
                                </span>
                                {site.eyebrow}
                            </p>
                            <Link
                                href="/contact"
                                className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-xs text-ink transition-colors duration-300 hover:border-emerald-500/50"
                            >
                                <span className="relative flex size-1.5 shrink-0" aria-hidden="true">
                                    <span className="absolute inset-0 rounded-full bg-emerald-500 opacity-60 motion-safe:animate-ping" />
                                    <span className="relative size-1.5 rounded-full bg-emerald-500" />
                                </span>
                                {availability.badge}
                            </Link>
                        </div>

                        <div className="relative flex max-w-210 flex-col gap-6">
                            <h1
                                id="hero-title"
                                className="text-4xl leading-[1.08] font-medium text-ink motion-safe:animate-fade-up min-[360px]:text-[40px] sm:text-5xl lg:text-[64px]"
                                style={{ animationDelay: "80ms" }}
                            >
                                <span className="sr-only">{site.name}, </span>
                                {site.role}
                            </h1>
                            <p
                                className="max-w-162.5 text-[17px] leading-[1.65] text-muted motion-safe:animate-fade-up"
                                style={{ animationDelay: "180ms" }}
                            >
                                {site.tagline}
                            </p>
                            <div className="flex flex-wrap gap-3 pt-2 motion-safe:animate-fade-up" style={{ animationDelay: "280ms" }}>
                                <Button href="/projects" variant="primary" size="lg">
                                    View projects
                                    <ArrowRight size={16} className="transition-transform duration-300 group-hover/btn:translate-x-0.5" />
                                </Button>
                                <Button href={site.resumeUrl} size="lg" data-resume-open>
                                    View resume
                                    <FileText
                                        size={16}
                                        className="hidden transition-transform duration-300 group-hover/btn:-translate-y-0.5 sm:block"
                                    />
                                </Button>
                                <Button
                                    href={site.resumeUrl}
                                    size="icon"
                                    className="size-12 max-sm:hidden"
                                    download
                                    aria-label="Download resume"
                                    title="Download resume"
                                >
                                    <Download size={16} className="transition-transform duration-300 group-hover/btn:translate-y-0.5" />
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Portrait with location; first on phones, right column on desktop */}
                    <figure
                        className="relative order-first justify-self-start motion-safe:animate-fade-up md:order-0 md:justify-self-end"
                        style={{ animationDelay: "200ms" }}
                    >
                        <div className="group relative size-28 overflow-hidden rounded-2xl border border-line bg-subtle shadow-[0_24px_60px_-30px_rgb(0_0_0/0.45)] sm:size-40 md:size-48 lg:size-72 lg:rounded-3xl">
                            <Image
                                src={profile}
                                alt={`Portrait of ${site.name}`}
                                sizes="(min-width: 1024px) 288px, (min-width: 768px) 192px, (min-width: 640px) 160px, 112px"
                                preload
                                className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                            />
                        </div>
                        <figcaption className="absolute -bottom-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-xs whitespace-nowrap text-ink shadow-sm">
                            <MapPin size={12} className="text-accent-ink" aria-hidden="true" />
                            {site.location.city}, {site.location.country}
                        </figcaption>
                    </figure>
                </div>

                <div className="flex flex-col gap-6 pt-8 motion-safe:animate-fade-up" style={{ animationDelay: "400ms" }}>
                    <hr className="border-line" />
                    <div className="flex items-center justify-between gap-6">
                        <div className="flex flex-col gap-1">
                            <p className="text-[28px] font-medium text-ink">{site.stats.value}</p>
                            <p className="text-xs text-muted">{site.stats.label}</p>
                        </div>
                        <ul className="flex flex-col items-end gap-1 text-right text-xs text-muted">
                            {site.stats.focus.map((item) => (
                                <li key={item}>{item}</li>
                            ))}
                        </ul>
                    </div>
                </div>
            </Container>
        </section>
    );
}
