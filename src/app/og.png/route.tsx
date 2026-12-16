import { ImageResponse } from "next/og";
import { site } from "@/data/site";

export const dynamic = "force-static";

/** 1200×630 social preview in the light theme palette, rendered at build time. */
export function GET() {
    return new ImageResponse(
        (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    padding: "70px 96px",
                    background: "#fafaf9",
                    color: "#171717",
                    position: "relative",
                }}
            >
                {/* Dot texture, top right */}
                <div style={{ position: "absolute", top: 68, right: 60, display: "flex", flexWrap: "wrap", width: 286, gap: 23 }}>
                    {Array.from({ length: 110 }, (_, i) => (
                        <div key={i} style={{ width: 3, height: 3, borderRadius: 3, background: "#d5d5d1" }} />
                    ))}
                </div>
                <div style={{ fontSize: 26, fontWeight: 600 }}>{site.name}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 100, fontSize: 18, letterSpacing: 1, color: "#666663" }}>
                    <div style={{ width: 10, height: 10, borderRadius: 10, background: "#171717" }} />
                    {site.eyebrow.toUpperCase()}
                </div>
                <div style={{ fontSize: 76, fontWeight: 500, marginTop: 30, lineHeight: 1.1 }}>{site.role}</div>
                <div style={{ fontSize: 24, color: "#666663", marginTop: 20 }}>{site.tagline}</div>
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-end",
                        marginTop: "auto",
                        paddingTop: 36,
                        borderTop: "1px solid #e1e1de",
                    }}
                >
                    <div style={{ fontSize: 34, fontWeight: 500 }}>{site.stats.value}</div>
                    <div style={{ fontSize: 22, color: "#2563eb" }}>{site.stats.focus.join(" · ")}</div>
                </div>
            </div>
        ),
        { width: 1200, height: 630 },
    );
}
