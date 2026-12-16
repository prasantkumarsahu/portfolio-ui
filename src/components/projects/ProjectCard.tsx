import { ArrowRight, ArrowUpRight, Globe } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import type { Project } from "@/data/projects";
import BrandIcon from "../ui/BrandIcon";
import Tag from "../ui/Tag";
import { cn } from "../ui/cn";
import ProjectPreview from "./ProjectPreview";

interface Props {
    project: Project;
    /** Position in the grid, used to stagger the scroll reveal */
    index?: number;
}

export default function ProjectCard({ project, index = 0 }: Props) {
    const external = project.href?.startsWith("http") ?? false;
    const onGitHub = project.href?.startsWith("https://github.com/") ?? false;

    return (
        <article
            data-project
            data-reveal
            data-spotlight
            data-filters={project.filters.join(",")}
            style={{ "--reveal-i": index % 2 } as CSSProperties}
            className={cn(
                "group relative flex min-w-0 flex-col rounded-xl border border-line bg-surface p-2",
                "transition-[translate,border-color,box-shadow] duration-300 ease-out",
                "focus-within:border-accent hover:-translate-y-1 hover:border-accent hover:shadow-[0_16px_40px_-20px_rgb(0_0_0/0.3)]",
                project.featured && "lg:col-span-2 lg:flex-row",
            )}
        >
            <div className={cn(project.featured && "lg:w-1/2 lg:shrink-0")}>
                <ProjectPreview kind={project.preview} tall={project.featured} />
            </div>

            <div className="flex flex-1 flex-col gap-4 p-4 sm:p-6">
                <div className="flex items-center justify-between text-[10px] uppercase">
                    <span className="text-muted">{project.category}</span>
                    <span
                        className="flex items-center gap-1 text-accent-ink opacity-0 transition-opacity group-hover:opacity-100"
                        aria-hidden="true"
                    >
                        Details <ArrowRight size={10} />
                    </span>
                </div>

                <div className="flex flex-col gap-3">
                    <h3 className="text-xl leading-snug font-medium text-ink sm:text-[22px]">
                        {/* Stretched link: the whole card opens the project's page */}
                        <Link href={`/projects/${project.slug}`} className="after:absolute after:inset-0 after:rounded-xl">
                            {project.title}
                        </Link>
                    </h3>
                    <p className="text-base leading-[1.65] text-muted">{project.summary}</p>
                </div>

                <ul className="flex flex-wrap gap-2" aria-label="Technologies">
                    {project.tags.map((tag) => (
                        <li key={tag}>
                            <Tag>{tag}</Tag>
                        </li>
                    ))}
                </ul>

                <p className="mt-auto flex flex-wrap items-baseline gap-x-2 gap-y-1 border-t border-line pt-4">
                    <span className="text-[13px] font-medium text-ink">{project.highlight}</span>
                    <span className="text-[10px] text-muted">/ {project.context}</span>
                </p>

                {project.href && (
                    <a
                        href={project.href}
                        className="relative z-10 flex items-center justify-between border-t border-line pt-4 text-sm text-accent-ink hover:underline"
                        {...(external && { target: "_blank", rel: "noopener noreferrer" })}
                    >
                        <span className="flex items-center gap-2">
                            {onGitHub ? <BrandIcon name="github" size={16} /> : external && <Globe size={16} aria-hidden="true" />}
                            {project.linkLabel ?? "View project"}
                            <span className="sr-only">
                                : {project.title}
                                {external && " (opens in a new tab)"}
                            </span>
                        </span>
                        <ArrowUpRight
                            size={18}
                            className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        />
                    </a>
                )}

                {project.repo && (
                    <a
                        href={project.repo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="relative z-10 -mt-2 flex w-fit items-center gap-2 text-sm text-muted hover:text-ink hover:underline"
                    >
                        <BrandIcon name="github" size={16} />
                        Source on GitHub
                        <span className="sr-only">: {project.title} (opens in a new tab)</span>
                    </a>
                )}
            </div>
        </article>
    );
}
