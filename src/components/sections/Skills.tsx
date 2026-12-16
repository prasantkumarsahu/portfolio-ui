import SkillTabs from "../skills/SkillTabs";
import Container from "../ui/Container";
import SectionHeader from "../ui/SectionHeader";

interface Props {
    /** The section is the whole page: its title becomes the h1 */
    page?: boolean;
}

export default function Skills({ page = false }: Props) {
    return (
        <section id="skills" aria-labelledby="skills-title" className={page ? undefined : "border-t border-line"}>
            <Container className="flex flex-col gap-8 py-16 lg:py-20">
                <SectionHeader
                    index="03"
                    eyebrow="Technical toolkit"
                    title="The right tools. A solid foundation."
                    description="Java and Spring Boot at the core, React.js and Next.js on the frontend, AWS and Docker to ship."
                    level={page ? 1 : 2}
                    headingId="skills-title"
                />
                <SkillTabs />
            </Container>
        </section>
    );
}
