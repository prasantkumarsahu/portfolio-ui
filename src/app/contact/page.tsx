import Contact from "@/components/sections/Contact";
import { availability, site } from "@/data/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
    title: `Contact · ${site.name}`,
    description: `Get in touch with ${site.name}. ${availability.detail}`,
    path: "/contact",
});

export default function ContactPage() {
    return <Contact page />;
}
