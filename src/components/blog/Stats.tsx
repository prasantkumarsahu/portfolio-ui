"use client";
import { useState, useEffect } from "react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, Legend } from "recharts";
import { blogApi, type Workspace } from "@/lib/publishing";
import { useAuth } from "../account/AuthProvider";
const keys = ["views", "comments", "likes", "bookmarks"] as const;
type Counts = Record<(typeof keys)[number], number>;
type Report = {
    articles: Record<string, Counts & { title: string }>;
    daily: Record<string, Partial<Counts>>;
    overview: { registered?: number; active?: number };
};
const date = (days: number) => new Date(Date.now() - 86400000 * days).toISOString().slice(0, 10);
export default function Stats({ workspace: w }: { workspace: Workspace }) {
    const { token } = useAuth();
    const [start, from] = useState(date(29)),
        [end, to] = useState(date(0)),
        [monthly, toggle] = useState(false),
        [data, set] = useState<Report>(),
        [error, show] = useState("");
    useEffect(() => {
        let active = true;
        set(undefined);
        show("");
        token()
            .then((t) => blogApi<Report>("stats?start=" + start + "&end=" + end, { token: t }))
            .then((v) => {
                if (active) set(v);
            })
            .catch((e) => {
                if (active) show(e.message);
            });
        return () => {
            active = false;
        };
    }, [start, end, token]);
    const series: Record<string, Counts> = {};
    if (data)
        for (let i = Date.parse(start); i <= Date.parse(end); i += 86400000) {
            const day = new Date(i).toISOString().slice(0, 10),
                key = monthly ? day.slice(0, 7) : day;
            const row = (series[key] ??= { views: 0, likes: 0, comments: 0, bookmarks: 0 });
            for (const name of keys) row[name] += data.daily[day]?.[name] || 0;
        }
    return (
        <section className="writer-stats grid grid-cols-1 gap-6 min-w-0">
            <h2 className="text-xl font-medium">Article performance</h2>
            {data && w.role === "admin" && (
                <dl className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {Object.entries({
                        "Registered users": data.overview.registered ?? "—",
                        "Approved authors": w.requests.filter((x) => x.status === "approved").length,
                        "Active (30 days)": data.overview.active,
                        "Pending requests": w.requests.filter((x) => x.status === "pending").length,
                    }).map(([key, value]) => (
                        <div key={key} className="bg-subtle p-4 rounded-xl">
                            <dt className="text-sm text-muted">{key}</dt>
                            <dd className="text-2xl mt-1 font-medium">{value}</dd>
                        </div>
                    ))}
                </dl>
            )}
            <div className="flex flex-wrap gap-4 text-sm text-muted">
                <label className="grid gap-1.5">
                    From
                    <input type="date" value={start} max={end} onChange={(e) => from(e.target.value)} />
                </label>
                <label className="grid gap-1.5">
                    To
                    <input type="date" value={end} max={date(0)} onChange={(e) => to(e.target.value)} />
                </label>
                <label className="grid gap-1.5">
                    Group by
                    <select value={monthly ? "month" : "day"} onChange={(e) => toggle(e.target.value === "month")}>
                        <option value="day">Day</option>
                        <option value="month">Month</option>
                    </select>
                </label>
            </div>
            {error ||
                (!data ? (
                    "Loading…"
                ) : (
                    <>
                        <ResponsiveContainer width="100%" height={250}>
                            <LineChart data={Object.entries(series).map(([date, v]) => ({ date, ...v }))}>
                                <XAxis dataKey="date" minTickGap={45} />
                                <YAxis allowDecimals={false} />
                                <Tooltip
                                    contentStyle={{
                                        background: "var(--surface)",
                                        borderColor: "var(--line)",
                                        borderRadius: 12,
                                    }}
                                />
                                <Legend />
                                {keys.map((k, i) => (
                                    <Line
                                        key={k}
                                        dataKey={k}
                                        stroke={["#3877EF", "#059669", "#D97706", "#A855F7"][i]}
                                        dot={false}
                                    />
                                ))}
                            </LineChart>
                        </ResponsiveContainer>
                        <div className="overflow-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr>
                                        <th>Popular articles</th>
                                        {keys.map((k) => (
                                            <th className="p-2" key={k}>
                                                {k}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {Object.entries(data.articles)
                                        .sort((a, b) => b[1].views - a[1].views)
                                        .map(([id, p]) => (
                                            <tr key={id}>
                                                <td>{p.title || "Untitled"}</td>
                                                {keys.map((k) => (
                                                    <td key={k} className="p-2">
                                                        {p[k]}
                                                    </td>
                                                ))}
                                            </tr>
                                        ))}
                                </tbody>
                            </table>
                        </div>
                        <p className="text-muted text-sm">
                            Views and remaining likes, comments and bookmarks created in the selected period (UTC).
                        </p>
                    </>
                ))}
        </section>
    );
}
