import Markdown, { type Components } from "react-markdown";

// Model output is rendered as Markdown without raw HTML (react-markdown's default), so
// an answer can never inject markup or scripts into the page.
const components: Components = {
    a: ({ href = "", children }) => {
        const external = /^https?:\/\//.test(href);
        return (
            <a
                href={href}
                className="text-accent-ink underline underline-offset-2 hover:no-underline"
                {...(external && { target: "_blank", rel: "noopener noreferrer" })}
            >
                {children}
            </a>
        );
    },
    p: ({ children }) => <p className="[&:not(:first-child)]:mt-3">{children}</p>,
    ul: ({ children }) => <ul className="mt-2 flex list-disc flex-col gap-1 pl-5 first:mt-0">{children}</ul>,
    ol: ({ children }) => <ol className="mt-2 flex list-decimal flex-col gap-1 pl-5 first:mt-0">{children}</ol>,
    strong: ({ children }) => <strong className="font-medium text-ink">{children}</strong>,
    code: ({ children }) => <code className="rounded bg-subtle px-1 py-0.5 font-mono text-[0.85em]">{children}</code>,
    // Headings and images are out of place in short answers; keep their text only
    h1: ({ children }) => <p className="font-medium">{children}</p>,
    h2: ({ children }) => <p className="font-medium">{children}</p>,
    h3: ({ children }) => <p className="font-medium">{children}</p>,
    img: () => null,
};

export function ChatMarkdown({ text }: { text: string }) {
    return <Markdown components={components}>{text}</Markdown>;
}
