import Contact from "@/components/sections/Contact";
import GitHubActivity from "@/components/sections/GitHubActivity";
import Hero from "@/components/sections/Hero";
import Projects from "@/components/sections/Projects";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ path: "/" });

// GitHub activity is fetched when the page is built and refreshed once a day
export const revalidate = 86400;

export default function Home() {
    return (
        <>
            <Hero />
            <Projects variant="highlights" />
            <GitHubActivity />
            <Contact />
        </>
    );
}
