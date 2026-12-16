import type { CSSProperties } from "react";
import { cn } from "../ui/cn";
import {
    ArrowUpRight,
    CircleDot,
    FolderGit2,
    GitCommitHorizontal,
    GitFork,
    GitPullRequest,
    Star,
    Tag,
    type LucideIcon,
} from "lucide-react";
import { site } from "@/data/site";
import { getGitHubData, type ActivityItem } from "@/lib/github";
import ScrollToEnd from "../ui/ScrollToEnd";
import BrandIcon from "../ui/BrandIcon";
import Container from "../ui/Container";
import SectionHeader from "../ui/SectionHeader";

interface Props {
    /** The section is the whole page: its title becomes the h1 */
    page?: boolean;
}

export default async function GitHubActivity({ page = false }: Props) {

    const data = await getGitHubData(site.githubUsername);

    const levelClass = ["bg-gh-0", "bg-gh-1", "bg-gh-2", "bg-gh-3", "bg-gh-4"];
    const activityIcon: Record<ActivityItem["kind"], LucideIcon> = {
        push: GitCommitHorizontal,
        create: FolderGit2,
        pr: GitPullRequest,
        issue: CircleDot,
        release: Tag,
        star: Star,
        fork: GitFork,
        other: GitCommitHorizontal,
    };

    const fmt = (iso: string, opts: Intl.DateTimeFormatOptions) =>
        new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso).toLocaleDateString("en-GB", { ...opts, timeZone: "UTC" });

    // A month label sits over the first week whose first day starts a new month
    const monthLabels = data.weeks.map((week, i) => {
        const first = week.find(Boolean);
        const prev = data.weeks[i - 1]?.find(Boolean);
        if (!first || i === 0) return "";
        return first.date.slice(5, 7) !== prev?.date.slice(5, 7) ? fmt(first.date, { month: "short" }) : "";
    });

    const tooltip = (count: number, date: string) =>
        `${count === 0 ? "No" : count} contribution${count === 1 ? "" : "s"} on ${fmt(date, { day: "numeric", month: "short", year: "numeric" })}`;

    const days = (n: number) => `${n} day${n === 1 ? "" : "s"}`;
    const stats = [
        { label: "Active days", value: data.activeDays },
        { label: "Current streak", value: days(data.currentStreak) },
        { label: "Longest streak", value: days(data.longestStreak) },
        ...(data.publicRepos !== null ? [{ label: "Public repos", value: data.publicRepos }] : []),
    ];

    return (
        <section id="github" aria-labelledby="github-title" className={cn(!page && "border-t border-line")}>
            <Container className="flex flex-col gap-10 py-16 lg:py-22">
                <SectionHeader
                    index="05"
                    eyebrow="Open source"
                    title="Building in public."
                    description="Contributions and recent activity from GitHub, refreshed every day."
                    level={page ? 1 : 2}
                    headingId="github-title"
                />

                <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
                    {/* Contribution graph */}
                    <div
                        data-reveal
                        className="flex min-w-0 flex-col gap-5 rounded-xl border border-line bg-surface p-5 sm:p-6"
                    >
                        <div className="flex flex-wrap items-baseline justify-between gap-3">
                            <p className="text-sm text-ink">
                                <span className="text-lg font-medium">{data.total.toLocaleString("en-US")}</span>{" "}
                                contributions in the last year
                            </p>
                            <a
                                href={data.profileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group inline-flex items-center gap-1.5 text-xs text-accent-ink hover:underline"
                            >
                                <BrandIcon name="github" size={14} />
                                @{data.username}
                                <ArrowUpRight
                                    size={12}
                                    className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                />
                            </a>
                        </div>

                        {
                            data.weeks.length ? (
                                <ScrollToEnd className="overflow-x-auto pb-1">
                                    <div className="inline-flex flex-col gap-1.5 text-[10px] text-muted">
                                        <div className="flex gap-0.75 pl-8" aria-hidden="true">
                                            {monthLabels.map((label, i) => (
                                                <span key={i} className="w-2.75 shrink-0 overflow-visible whitespace-nowrap">{label}</span>
                                            ))}
                                        </div>
                                        <div className="flex gap-2">
                                            <div className="grid w-6 grid-rows-7 gap-0.75 leading-2.75" aria-hidden="true">
                                                <span />
                                                <span>Mon</span>
                                                <span />
                                                <span>Wed</span>
                                                <span />
                                                <span>Fri</span>
                                                <span />
                                            </div>
                                            <div
                                                className="grid grid-flow-col grid-rows-7 gap-0.75"
                                                role="img"
                                                aria-label={`${data.total} contributions in the last year`}
                                            >
                                                {data.weeks.map((week, c) =>
                                                    week.map((day, r) =>
                                                        day ? (
                                                            <span
                                                                key={`${c}-${r}`}
                                                                className={cn(
                                                                    "reveal-cell size-2.75 rounded-xs outline outline-black/5 -outline-offset-1 transition-[scale] duration-150 hover:scale-125 dark:outline-white/5",
                                                                    levelClass[day.level],
                                                                )}
                                                                style={{ "--c": c } as CSSProperties}
                                                                title={tooltip(day.count, day.date)}
                                                            />
                                                        ) : (
                                                            <span key={`${c}-${r}`} className="size-2.75" />
                                                        ),
                                                    ),
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-end gap-1 pt-1" aria-hidden="true">
                                            Less
                                            {levelClass.map((cls) => (
                                                <span key={cls} className={cn("size-2.75 rounded-xs outline outline-black/5 -outline-offset-1 dark:outline-white/5", cls)} />
                                            ))}
                                            More
                                        </div>
                                    </div>
                                </ScrollToEnd>
                            ) : (
                                <p className="text-sm text-muted">
                                    The contribution graph couldn’t be loaded right now. See it on{" "}
                                    <a href={data.profileUrl} className="text-accent-ink hover:underline">GitHub</a>.
                                </p>
                            )
                        }

                        <dl className="mt-auto grid grid-cols-2 gap-4 border-t border-line pt-4 sm:grid-cols-4">
                            {
                                stats.map((stat) => (
                                    <div key={stat.label} className="flex flex-col gap-1">
                                        <dt className="text-[10px] uppercase text-muted">{stat.label}</dt>
                                        <dd className="text-lg font-medium text-ink">{stat.value}</dd>
                                    </div>
                                ))
                            }
                        </dl>
                    </div>

                    {/* Recent activity */}
                    <div
                        data-reveal
                        style={{ "--reveal-i": 1 } as CSSProperties}
                        className="flex min-w-0 flex-col gap-4 rounded-xl border border-line bg-surface p-5 sm:p-6"
                    >
                        <p className="text-[10px] uppercase text-muted">Recent activity</p>
                        {
                            data.activity.length ? (
                                <ol className="relative flex flex-col gap-4 before:absolute before:top-2 before:bottom-2 before:left-2.75 before:w-px before:bg-line">
                                    {data.activity.map((item, i) => {
                                        const Icon = activityIcon[item.kind];
                                        return (
                                            <li key={i} className="relative flex gap-3">
                                                <span className="relative flex size-6 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-muted">
                                                    <Icon size={12} />
                                                </span>
                                                <div className="flex min-w-0 flex-col gap-0.5">
                                                    {item.url ? (
                                                        <a
                                                            href={item.url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="truncate text-sm text-ink hover:text-accent-ink hover:underline"
                                                            title={item.text}
                                                        >
                                                            {item.text}
                                                        </a>
                                                    ) : (
                                                        <p className="truncate text-sm text-ink" title={item.text}>
                                                            {item.text}
                                                        </p>
                                                    )}
                                                    <p className="text-xs text-muted">
                                                        <a
                                                            href={item.repoUrl}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="text-accent-ink hover:underline"
                                                        >
                                                            {item.repo}
                                                        </a>
                                                        {" · "}
                                                        <time dateTime={item.date}>{fmt(item.date, { day: "numeric", month: "short" })}</time>
                                                    </p>
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ol>
                            ) : (
                                <p className="text-sm text-muted">No recent public activity.</p>
                            )
                        }
                    </div>
                </div>
            </Container>
        </section>
    );
}
