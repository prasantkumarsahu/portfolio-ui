import type { ReactNode } from "react";
import Eyebrow from "./Eyebrow";

interface Props {
    index: string;
    eyebrow: string;
    title: string;
    description?: string;
    headingId?: string;
    /** 1 when the section is the page itself (its own page), 2 inside a longer page */
    level?: 1 | 2;
    children?: ReactNode;
}

export default function SectionHeader({ index, eyebrow, title, description, headingId, level = 2, children }: Props) {
    const Heading = level === 1 ? "h1" : "h2";
    return (
        <div className="flex flex-col gap-4" data-reveal>
            <Eyebrow>
                {index} / {eyebrow}
            </Eyebrow>
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
                <Heading
                    id={headingId}
                    className={
                        level === 1
                            ? "max-w-172.5 text-4xl leading-[1.1] font-medium text-ink sm:text-5xl"
                            : "max-w-172.5 text-[28px] leading-[1.2] font-medium text-ink sm:text-4xl"
                    }
                >
                    {title}
                </Heading>
                {description && <p className="text-sm leading-[1.6] text-muted lg:w-90 lg:shrink-0">{description}</p>}
            </div>
            {children}
        </div>
    );
}
