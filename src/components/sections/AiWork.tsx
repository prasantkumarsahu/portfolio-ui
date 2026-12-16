import type { CSSProperties } from "react";
import { cn } from "../ui/cn";
import { ArrowRight, Cpu, Database, Plug, Workflow } from "lucide-react";
import { aiExplorations } from "@/data/ai";
import Container from "../ui/Container";
import SectionHeader from "../ui/SectionHeader";

interface Props {
    /** The section is the whole page: its title becomes the h1 */
    page?: boolean;
}

export default function AiWork({ page = false }: Props) {
    const icons = { workflow: Workflow, cpu: Cpu, database: Database, plug: Plug };

    return (
        <section id="ai" aria-labelledby="ai-title" className={cn(!page && "border-t border-line")}>
            <Container className="flex flex-col gap-10 py-16 lg:py-22">
                <SectionHeader
                    index="04"
                    eyebrow="Beyond the application"
                    title="AI and intelligent systems"
                    description="Generative AI I build into enterprise document workflows at IBM."
                    level={page ? 1 : 2}
                    headingId="ai-title"
                />

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
                    {
                        aiExplorations.map((item, index) => {
                            const Icon = icons[item.icon];
                            return (
                                <article
                                    key={item.title}
                                    data-reveal
                                    data-spotlight
                                    style={{ "--reveal-i": index } as CSSProperties}
                                    className="group relative flex flex-col gap-6 rounded-xl border border-line bg-surface p-6 transition-[translate,border-color,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:border-accent/60 hover:shadow-[0_16px_40px_-20px_rgb(0_0_0/0.3)]"
                                >
                                    <div className="flex items-center justify-between">
                                        <span className="flex size-10 items-center justify-center rounded-lg bg-subtle text-ink transition-colors duration-300 group-hover:bg-accent/10 group-hover:text-accent-ink">
                                            <Icon
                                                size={20}
                                                strokeWidth={1.75}
                                                className="transition-transform duration-500 ease-out group-hover:scale-110"
                                            />
                                        </span>
                                        <span className="text-[10px] uppercase text-muted">In production</span>
                                    </div>

                                    <div className="flex flex-col gap-3">
                                        <p className="text-[10px] font-medium uppercase text-muted">{item.label}</p>
                                        <h3 className="text-[22px] font-medium text-ink">{item.title}</h3>
                                        <p className="text-base leading-[1.65] text-muted lg:text-[17px]">
                                            {item.description}
                                        </p>
                                    </div>

                                    <ol className="mt-auto flex items-center justify-between border-t border-line pt-4 text-[11px] text-muted" aria-label="Concept flow">
                                        {item.flow.map((stage, i) => (
                                            <li key={i} className="flex items-center gap-2">
                                                {stage}
                                                {i < item.flow.length - 1 && (
                                                    <ArrowRight
                                                        size={12}
                                                        aria-hidden="true"
                                                        className="transition-transform duration-300 group-hover:translate-x-0.5"
                                                        style={{ transitionDelay: `${i * 90}ms` } as CSSProperties}
                                                    />
                                                )}
                                            </li>
                                        ))}
                                    </ol>
                                </article>
                            );
                        })
                    }
                </div>
            </Container>
        </section>
    );
}
