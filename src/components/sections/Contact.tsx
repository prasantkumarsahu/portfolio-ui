import type { CSSProperties } from "react";
import { cn } from "../ui/cn";
import { ArrowUpRight, Mail, MapPin } from "lucide-react";
import { availability, contactChannels, site } from "@/data/site";
import BrandIcon from "../ui/BrandIcon";
import Container from "../ui/Container";
import Eyebrow from "../ui/Eyebrow";

interface Props {
    /** The section is the whole page: its title becomes the h1 */
    page?: boolean;
}

export default function Contact({ page = false }: Props) {
    const Heading = page ? "h1" : "h2";

    return (
        <section id="contact" aria-labelledby="contact-title" className={cn(!page && "border-t border-line")}>
            <Container
                className="flex flex-col gap-12 pt-16 pb-12 lg:flex-row lg:justify-between lg:pt-22 lg:pb-16"
            >
                <div className="flex max-w-156 flex-col gap-6" data-reveal>
                    <Eyebrow>06 / Contact</Eyebrow>
                    <Heading
                        id="contact-title"
                        className="text-[36px] font-medium leading-[1.12] text-ink sm:text-5xl"
                    >
                        Let’s build something together
                    </Heading>
                    <p className="text-[17px] leading-[1.65] text-muted">
                        Have a system to build or a problem to untangle? Let’s start a conversation.
                    </p>
                    <p className="text-sm text-muted">
                        Quick question first?{" "}
                        <a href="/contact" data-chat-open aria-haspopup="dialog" className="text-accent-ink hover:underline">
                            Ask the AI assistant about me
                        </a>
                        .
                    </p>
                    <p className="flex items-start gap-2.5 text-sm leading-[1.6] text-ink">
                        <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-emerald-500" aria-hidden="true" />
                        {availability.detail}
                    </p>
                    <p className="flex items-center gap-2.5 text-sm text-muted">
                        <MapPin size={14} className="shrink-0 text-accent-ink" aria-hidden="true" />
                        Based in {site.location.city}, {site.location.country}
                    </p>
                </div>

                <div className="flex flex-col gap-6 lg:w-96" data-reveal style={{ "--reveal-i": 1 } as CSSProperties}>
                    <p className="text-[10px] uppercase text-muted">Get in touch</p>
                    <ul className="flex flex-col gap-4">
                        {
                            contactChannels.map((channel) => (
                                <li key={channel.label}>
                                    <a
                                        href={channel.href}
                                        className="group -mx-3 flex items-center gap-4 rounded-lg px-3 py-2 transition-colors duration-300 hover:bg-subtle"
                                        {...(channel.href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
                                    >
                                        <span className="text-muted">
                                            {channel.icon === "mail" ? (
                                                <Mail size={18} />
                                            ) : (
                                                <BrandIcon name={channel.icon} />
                                            )}
                                        </span>
                                        <span className="flex flex-1 flex-col">
                                            <span className="text-[10px] text-muted">{channel.label}</span>
                                            <span className="text-sm text-accent-ink group-hover:underline">
                                                {channel.value}
                                            </span>
                                        </span>
                                        <ArrowUpRight
                                            size={16}
                                            className="text-accent-ink transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                        />
                                    </a>
                                </li>
                            ))
                        }
                    </ul>
                </div>
            </Container>
        </section>
    );
}
