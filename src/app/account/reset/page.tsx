import type { Metadata } from "next";
import ResetPasswordForm from "@/components/account/ResetPasswordForm";
import Container from "@/components/ui/Container";
import SectionHeader from "@/components/ui/SectionHeader";
import { site } from "@/data/site";

export const metadata: Metadata = {
    title: { absolute: `Set a new password · ${site.name}` },
    robots: { index: false, follow: false },
};

export default function ResetPasswordPage() {
    return (
        <section aria-labelledby="reset-title">
            <Container className="flex flex-col gap-8 pt-12 pb-16 lg:pt-16 lg:pb-22">
                <SectionHeader index="00" eyebrow="Account" title="Set a new password" headingId="reset-title" level={1} />
                <ResetPasswordForm />
            </Container>
        </section>
    );
}
