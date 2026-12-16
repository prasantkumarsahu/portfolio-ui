import type { CSSProperties } from "react";
import { cn } from "../ui/cn";
import { ArrowUpRight, Award, Minus, Plus } from "lucide-react";
import { certifications, roles } from "@/data/experience";
import { availability } from "@/data/site";
import Container from "../ui/Container";
import SectionHeader from "../ui/SectionHeader";
import Tag from "../ui/Tag";

interface Props {
    /** The section is the whole page: its title becomes the h1 */
    page?: boolean;
}

export default function Experience({ page = false }: Props) {
    return (
        <section id="experience" aria-labelledby="experience-title" className={cn(!page && "border-t border-line")}>
            <Container className="flex flex-col gap-10 py-16 lg:py-22">
                <SectionHeader
                    index="02"
                    eyebrow="Experience"
                    title="A steady path in software."
                    description="Three years of Java and React across fintech, HR tech and automotive, now at IBM."
                    level={page ? 1 : 2}
                    headingId="experience-title"
                />

                <ol className="flex flex-col">
                    {
                        roles.map((role, i) => (
                            <li key={i}
                                data-reveal
                                style={{ "--reveal-i": i } as CSSProperties}
                                className="grid grid-cols-[16px_1fr] gap-x-4 gap-y-3 pb-7 last:pb-0 lg:grid-cols-[16px_192px_1fr] lg:gap-x-8"
                            >
                                <span className="relative flex justify-center pt-2" aria-hidden="true">
                                    {role.current && (
                                        <span className="absolute top-2 size-1.75 rounded-full bg-accent opacity-50 motion-safe:animate-ping" />
                                    )}
                                    <span
                                        className={cn(
                                            "size-1.75 rounded-full",
                                            role.current ? "bg-accent" : "border border-muted",
                                        )}
                                    />
                                </span>

                                <div className="flex flex-col gap-3 pt-1">
                                    <p className="text-[13px] text-muted">{role.period}</p>
                                    {role.current && (
                                        <p className="text-[10px] font-medium uppercase text-accent-ink">
                                            Current role
                                        </p>
                                    )}
                                    {role.current && availability.servingNotice && (
                                        <p className="text-xs text-muted">
                                            Serving notice · LWD {availability.lastWorkingDay}
                                        </p>
                                    )}
                                </div>

                                <div
                                    className={cn(
                                        "col-start-2 flex flex-col gap-5 lg:col-start-3",
                                        i < roles.length - 1 && "border-b border-line pb-8",
                                    )}
                                >
                                    <details className="disclosure group" name="experience" open={i === 0}>
                                        <summary className="flex cursor-pointer list-none items-start justify-between gap-4 [&::-webkit-details-marker]:hidden">
                                            <div className="flex flex-col gap-2">
                                                <h3 className="text-xl font-medium text-ink sm:text-2xl">
                                                    {role.company}
                                                </h3>
                                                <p className="text-base text-muted sm:text-lg">{role.title}</p>
                                                <p className="text-[13px] text-muted">{role.project}</p>
                                            </div>
                                            <span className="relative flex size-8 shrink-0 items-center justify-center rounded-md border border-line text-ink transition-[color,border-color] duration-300 group-hover:border-muted/50 group-open:border-accent group-open:text-accent-ink">
                                                <Plus size={16} className="absolute transition-[rotate,opacity] duration-300 group-open:rotate-90 group-open:opacity-0" />
                                                <Minus size={16} className="absolute -rotate-90 opacity-0 transition-[rotate,opacity] duration-300 group-open:rotate-0 group-open:opacity-100" />
                                                <span className="sr-only">Toggle role notes</span>
                                            </span>
                                        </summary>

                                        <div className="mt-5 rounded-lg bg-subtle p-4">
                                            <p className="text-[10px] uppercase text-muted">
                                                Highlights
                                            </p>
                                            <ul className="mt-3 flex flex-col gap-3 text-[13px] leading-[1.7] text-muted">
                                                {role.notes.map((note) => (
                                                    <li key={note} className="flex gap-2 before:content-['•']">{note}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    </details>

                                    <ul className="flex flex-wrap gap-2" aria-label="Technologies">
                                        {role.tags.map((tag) => <li key={tag}><Tag>{tag}</Tag></li>)}
                                    </ul>
                                </div>
                            </li>
                        ))
                    }
                </ol>

                <div className="flex flex-col gap-4 border-t border-line pt-8 lg:flex-row lg:gap-8" data-reveal>
                    <h3 className="text-[11px] font-medium uppercase text-muted lg:w-60 lg:shrink-0 lg:pl-12">
                        Certifications
                    </h3>
                    <ul className="flex flex-col gap-3">
                        {
                            certifications.map((cert) => (
                                <li key={cert.name} className="flex items-start gap-3">
                                    <Award size={18} className="mt-0.5 shrink-0 text-muted" aria-hidden="true" />
                                    <p className="text-sm text-ink">
                                        {cert.name}
                                        <a
                                            href={cert.href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="ml-2 inline-flex items-center gap-0.5 text-xs text-accent-ink hover:underline"
                                        >
                                            {cert.issuer} <ArrowUpRight size={12} />
                                        </a>
                                    </p>
                                </li>
                            ))
                        }
                    </ul>
                </div>
            </Container>
        </section>
    );
}
