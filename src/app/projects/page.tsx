import Projects from "@/components/sections/Projects";
import { site } from "@/data/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
    title: `Projects · ${site.name}`,
    description: `Production systems for automotive, HR and private-equity clients, plus open-source AI tools and a programming language built by ${site.name}.`,
    path: "/projects",
});

export default function ProjectsPage() {
    return <Projects variant="page" />;
}
