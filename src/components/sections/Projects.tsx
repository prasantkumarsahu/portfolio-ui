import { ArrowRight } from "lucide-react";
import { homeProjects, projectFilters, projects } from "@/data/projects";
import ProjectCard from "../projects/ProjectCard";
import ProjectFilters from "../projects/ProjectFilters";
import Button from "../ui/Button";
import Container from "../ui/Container";
import SectionHeader from "../ui/SectionHeader";

interface Props {
    /**
     * page: every project with filters, titled as the page (h1).
     * highlights: a few selected projects for the home page, linking to the rest.
     */
    variant?: "page" | "highlights";
}

export default function Projects({ variant = "page" }: Props) {
    const page = variant === "page";
    const shown = page ? projects : homeProjects;

    return (
        <section id="projects" aria-labelledby="projects-title" className={page ? undefined : "border-t border-line"}>
            <Container className="flex flex-col gap-8 pt-12 pb-16 lg:pt-16 lg:pb-22">
                <SectionHeader
                    index="01"
                    eyebrow="Selected work"
                    title="Systems, built end to end."
                    description="Production systems for automotive, HR and private-equity clients, plus open-source AI tools and a programming language I built."
                    level={page ? 1 : 2}
                    headingId="projects-title"
                />

                {page && <ProjectFilters filters={[...projectFilters]} total={projects.length} />}

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    {shown.map((project, i) => (
                        <ProjectCard key={project.slug} project={project} index={i} />
                    ))}
                </div>

                {!page && (
                    <Button href="/projects" size="lg" className="self-start" data-reveal>
                        All {projects.length} projects
                        <ArrowRight size={16} className="transition-transform duration-300 group-hover/btn:translate-x-0.5" />
                    </Button>
                )}
            </Container>
        </section>
    );
}
