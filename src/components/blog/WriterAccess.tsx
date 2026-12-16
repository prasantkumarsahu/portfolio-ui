import Link from "next/link";
import {
    ArrowRight,
    ArrowUpRight,
    BookOpen,
    ChartNoAxesColumn,
    Check,
    Clock3,
    CodeXml,
    FilePenLine,
    LockKeyhole,
    PenLine,
    RefreshCw,
    ShieldCheck,
} from "lucide-react";

const states = {
    guest: [
        "Writer dashboard",
        "Sign in to manage your articles, pick up a draft or request access to write for the community.",
        "Sign in to continue",
    ],
    none: [
        "Become a writer",
        "Request author access to publish in the community. Once approved, you can publish your own articles without further review.",
        "Request author access",
    ],
    pending: [
        "Request in review",
        "Your request is with the site owner. Once approved, you can start writing and publishing here.",
        "Check status",
    ],
    rejected: [
        "Request declined",
        "Your request for author access was declined. You can submit another request for review.",
        "Request access again",
    ],
    revoked: [
        "Writing access paused",
        "You can no longer edit or publish. Your published articles remain visible unless the site owner takes them down.",
        "Check status",
    ],
} as const;
type AccessState = keyof typeof states;

export default function WriterAccess({
    role,
    busy = false,
    onAction,
}: {
    role: AccessState;
    busy?: boolean;
    onAction: () => void;
}) {
    const [title, description, action] = states[role];
    const checking = role === "pending" || role === "revoked";
    return (
        <div className="writer-entry">
            <div className="grid items-center gap-10 md:grid-cols-[1.1fr_1fr] lg:gap-16">
                <div>
                    <span className="mb-5 grid size-12 place-items-center rounded-2xl bg-accent/10 text-accent-ink">
                        {checking ? <Clock3 /> : <PenLine />}
                    </span>
                    <h1 className="text-4xl lg:text-5xl font-semibold tracking-tight text-balance">{title}</h1>
                    <p className="mt-4 max-w-[44ch] leading-relaxed text-muted">{description}</p>
                    <div className="mt-7 flex flex-wrap gap-x-5 gap-y-3 items-center">
                        <button className="writer-btn primary" disabled={busy} onClick={onAction}>
                            {busy ? "Please wait…" : action}
                            {checking ? <RefreshCw size={16} /> : <ArrowRight size={16} />}
                        </button>
                        <Link className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink" href="/community">
                            Read community posts <ArrowUpRight size={15} />
                        </Link>
                    </div>
                    {role === "guest" && (
                        <p className="mt-5 flex items-start gap-2 text-[13px] leading-5 text-muted">
                            <ShieldCheck className="shrink-0 mt-0.5" size={16} />
                            New writers need one-time approval before they can write.
                        </p>
                    )}
                </div>
                <div className="writer-illustration" aria-hidden="true">
                    <div className="writer-paper">
                        <div className="flex items-center justify-between text-xs text-muted">
                            <span className="inline-flex items-center gap-1.5">
                                <FilePenLine size={14} /> Draft
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <Check size={14} className="text-emerald-500" />
                                Saved
                            </span>
                        </div>
                        <div className="my-4 h-px bg-line" />
                        <p className="text-xl font-semibold tracking-tight">
                            How I built my first API
                            <span className="ml-1 border-r-2 border-accent" />
                        </p>
                        <div className="my-4 grid gap-2">
                            <span className="h-1.5 rounded bg-line" />
                            <span className="h-1.5 w-4/5 rounded bg-line" />
                        </div>
                        <div className="rounded-xl bg-subtle p-3 font-mono text-xs leading-6">
                            <div className="flex justify-between">
                                <span className="text-accent-ink">@app.get("/")</span>
                                <CodeXml size={16} className="text-muted" />
                            </div>
                            <div>def home():</div>
                            <div className="pl-4">return "Hello, world!"</div>
                        </div>
                    </div>
                </div>
            </div>
            <div className="mt-12 border-t border-line pt-8 grid gap-6 sm:grid-cols-3 sm:gap-8">
                {[
                    {
                        icon: LockKeyhole,
                        title: "Private drafts",
                        text: "Save edits automatically while the published version stays live.",
                    },
                    {
                        icon: BookOpen,
                        title: "Technical writing",
                        text: "Preview code, diagrams and equations before publishing.",
                    },
                    {
                        icon: ChartNoAxesColumn,
                        title: "Article analytics",
                        text: "Track views, likes, comments and bookmarks over time.",
                    },
                ].map(({ icon: Icon, title, text }) => (
                    <div key={title}>
                        <h2 className="flex gap-2 items-center font-medium">
                            <Icon size={17} className="text-accent-ink" />
                            {title}
                        </h2>
                        <p className="text-sm mt-2 text-muted leading-relaxed">{text}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}
