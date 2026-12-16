import type { Metadata } from "next";
import InboxView from "@/components/account/InboxView";
import Container from "@/components/ui/Container";
import SectionHeader from "@/components/ui/SectionHeader";
import { site } from "@/data/site";

export const metadata: Metadata = {
    title: { absolute: `Inbox · ${site.name}` },
    robots: { index: false, follow: false },
};

export default function InboxPage() {
    return (
        <section aria-labelledby="inbox-title">
            <Container className="flex flex-col gap-8 pt-12 pb-16 lg:pt-16 lg:pb-22">
                <SectionHeader index="00" eyebrow="Owner only" title="Inbox" description="Messages sent from the contact form." headingId="inbox-title" level={1} />
                <InboxView />
            </Container>
        </section>
    );
}
