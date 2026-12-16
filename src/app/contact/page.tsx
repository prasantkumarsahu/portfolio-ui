import ContactForm from "@/components/contact/ContactForm";
import Contact from "@/components/sections/Contact";
import Container from "@/components/ui/Container";
import { availability, site } from "@/data/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
    title: `Contact · ${site.name}`,
    description: `Get in touch with ${site.name}. ${availability.detail}`,
    path: "/contact",
});

export default function ContactPage() {
    return (
        <>
            <Contact page />
            <Container className="pb-16 lg:pb-22">
                <div className="max-w-156" data-reveal>
                    <ContactForm />
                </div>
            </Container>
        </>
    );
}
