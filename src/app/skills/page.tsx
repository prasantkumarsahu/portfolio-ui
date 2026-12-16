import AiWork from "@/components/sections/AiWork";
import Skills from "@/components/sections/Skills";
import { site } from "@/data/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
    title: `Skills · ${site.name}`,
    description: `${site.name}'s technical toolkit: Java and Spring Boot, React.js and Next.js, AWS and Docker, and Generative AI with LangChain, RAG and MCP.`,
    path: "/skills",
});

export default function SkillsPage() {
    return (
        <>
            <Skills page />
            <AiWork />
        </>
    );
}
