import Experience from "@/components/sections/Experience";
import { site } from "@/data/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
    title: `Experience · ${site.name}`,
    description: `${site.name}'s experience: Java, Spring Boot, React and Generative AI across fintech, HR tech and automotive, now at IBM.`,
    path: "/experience",
});

export default function ExperiencePage() {
    return <Experience page />;
}
