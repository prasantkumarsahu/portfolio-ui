import { ArrowLeft, ArrowRight, ArrowUpRight, Globe, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import ProjectPreview from "@/components/projects/ProjectPreview";
import BrandIcon from "@/components/ui/BrandIcon";
import Button from "@/components/ui/Button";
import Container from "@/components/ui/Container";
import Eyebrow from "@/components/ui/Eyebrow";
import Tag from "@/components/ui/Tag";
import { roles } from "@/data/experience";
import { projects } from "@/data/projects";
import { site } from "@/data/site";
import { pageMetadata } from "@/lib/seo";

// Only the projects in the data exist; anything else is a 404
export const dynamicParams = false;

export function generateStaticParams() {
    return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
    const { slug } = await params;
    const project = projects.find((p) => p.slug === slug);
    if (!project) return {};
    return pageMetadata({ title: `${project.title} · ${site.name}`, description: project.summary, path: `/projects/${slug}` });
}

const neighbourLink =
    "group flex flex-col gap-1 rounded-lg border border-line p-4 transition-colors hover:border-accent/60 hover:bg-subtle";

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
    const { slug } = await params;
    const i = projects.findIndex((p) => p.slug === slug);
    if (i === -1) notFound();

    const project = projects[i];
    const previous = projects[(i - 1 + projects.length) % projects.length];
    const next = projects[(i + 1) % projects.length];

    // Client work: the highlights of the role it was done in
    const role = project.company ? roles.find((r) => r.company === project.company) : undefined;
    const external = project.href?.startsWith("http") ?? false;
    const onGitHub = project.href?.startsWith("https://github.com/") ?? false;
    const firstName = site.name.split(" ")[0];

    return (
        <article aria-labelledby="project-title">
            <Container className="flex flex-col gap-10 pt-10 pb-16 lg:pt-14 lg:pb-22">
                <Link
                    href="/projects"
                    className="group inline-flex w-fit items-center gap-1.5 text-sm text-muted transition-colors hover:text-ink"
                >
                    <ArrowLeft size={14} className="transition-transform duration-300 group-hover:-translate-x-0.5" />
                    All projects
                </Link>

                <header className="flex flex-col gap-5 motion-safe:animate-fade-up">
                    <Eyebrow>{project.category}</Eyebrow>
                    <h1 id="project-title" className="max-w-210 text-4xl leading-[1.1] font-medium text-ink sm:text-5xl">
                        {project.title}
                    </h1>
                    <p className="max-w-180 text-[17px] leading-[1.65] text-muted">{project.summary}</p>
                    <div className="flex flex-wrap gap-3 pt-2">
                        {project.href && (
                            <Button
                                href={project.href}
                                variant="primary"
                                size="lg"
                                {...(external && { target: "_blank", rel: "noopener noreferrer" })}
                            >
                                {onGitHub ? <BrandIcon name="github" size={16} /> : <Globe size={16} />}
                                {project.linkLabel ?? "View project"}
                                <ArrowUpRight size={16} />
                            </Button>
                        )}
                        {project.repo && (
                            <Button href={project.repo} size="lg" target="_blank" rel="noopener noreferrer">
                                <BrandIcon name="github" size={16} />
                                Source on GitHub
                            </Button>
                        )}
                        <Button
                            href="/contact"
                            size="lg"
                            data-chat-open
                            data-chat-question={`Tell me about ${firstName}'s work on ${project.title}.`}
                            aria-haspopup="dialog"
                        >
                            <Sparkles size={16} />
                            Ask about this project
                        </Button>
                    </div>
                </header>

                <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12">
                    <div className="rounded-xl border border-line bg-surface p-2" data-reveal>
                        <ProjectPreview kind={project.preview} tall />
                    </div>

                    <dl className="flex flex-col gap-6" data-reveal style={{ "--reveal-i": 1 } as CSSProperties}>
                        <div className="flex flex-col gap-2">
                            <dt className="text-[10px] text-muted uppercase">Highlight</dt>
                            <dd className="text-lg font-medium text-ink">{project.highlight}</dd>
                        </div>
                        <div className="flex flex-col gap-2 border-t border-line pt-6">
                            <dt className="text-[10px] text-muted uppercase">{project.company ? "Client and team" : "Context"}</dt>
                            <dd className="text-sm text-ink">{project.context}</dd>
                        </div>
                        <div className="flex flex-col gap-3 border-t border-line pt-6">
                            <dt className="text-[10px] text-muted uppercase">Technologies</dt>
                            <dd>
                                <ul className="flex flex-wrap gap-2">
                                    {project.tags.map((tag) => (
                                        <li key={tag}>
                                            <Tag>{tag}</Tag>
                                        </li>
                                    ))}
                                </ul>
                            </dd>
                        </div>
                    </dl>
                </div>

                {role && (
                    <section aria-labelledby="role-title" className="flex flex-col gap-5 border-t border-line pt-10" data-reveal>
                        <div className="flex flex-col gap-2">
                            <Eyebrow>The role</Eyebrow>
                            <h2 id="role-title" className="text-2xl font-medium text-ink">
                                {role.title}, {role.company}
                            </h2>
                            <p className="text-sm text-muted">
                                {role.period} · {role.project}
                            </p>
                        </div>
                        <ul className="flex max-w-200 flex-col gap-3 text-[15px] leading-[1.7] text-muted">
                            {role.notes.map((note) => (
                                <li key={note} className="flex gap-2 before:content-['•']">
                                    {note}
                                </li>
                            ))}
                        </ul>
                        <Link
                            href="/experience"
                            className="group inline-flex w-fit items-center gap-1.5 text-sm text-accent-ink hover:underline"
                        >
                            Full experience
                            <ArrowRight size={14} className="transition-transform duration-300 group-hover:translate-x-0.5" />
                        </Link>
                    </section>
                )}

                <nav aria-label="More projects" className="grid gap-4 border-t border-line pt-8 sm:grid-cols-2">
                    <Link href={`/projects/${previous.slug}`} className={neighbourLink}>
                        <span className="inline-flex items-center gap-1 text-[10px] text-muted uppercase">
                            <ArrowLeft size={10} /> Previous
                        </span>
                        <span className="text-sm font-medium text-ink">{previous.title}</span>
                    </Link>
                    <Link href={`/projects/${next.slug}`} className={`${neighbourLink} items-end text-right`}>
                        <span className="inline-flex items-center gap-1 text-[10px] text-muted uppercase">
                            Next <ArrowRight size={10} />
                        </span>
                        <span className="text-sm font-medium text-ink">{next.title}</span>
                    </Link>
                </nav>
            </Container>
        </article>
    );
}
