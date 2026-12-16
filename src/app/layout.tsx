import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";
import AuthProvider from "@/components/account/AuthProvider";
import ChatPanel from "@/components/chat/ChatPanel";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import JsonLd from "@/components/layout/JsonLd";
import PageEffects from "@/components/layout/PageEffects";
import ResumeDialog from "@/components/layout/ResumeDialog";
import { site } from "@/data/site";
import { personJsonLd } from "@/lib/seo";
import { siteUrl } from "@/lib/site-url";
import profile from "@/assets/profile.jpg";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-inter" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-jetbrains-mono" });

export const metadata: Metadata = {
    metadataBase: siteUrl(),
    title: site.title,
    description: site.description,
    authors: [{ name: site.name }],
    icons: {
        icon: [
            { url: "/favicon.ico", sizes: "any" },
            { url: "/icon.png", type: "image/png", sizes: "192x192" },
        ],
        apple: "/apple-touch-icon.png",
    },
    alternates: { types: { "application/rss+xml": [{ url: "/rss.xml", title: `Blogs · ${site.name}` }] } },
};

export const viewport: Viewport = {
    themeColor: [
        { media: "(prefers-color-scheme: light)", color: "#fafaf9" },
        { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
    ],
};

// Apply the saved or system theme before first paint to avoid a flash, and mark that JS
// runs (scroll-reveal styles only apply then, so without JS content simply shows)
const themeScript = `(() => {
    let theme = null;
    try { theme = localStorage.getItem("theme"); } catch {}
    const dark = theme ? theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.classList.add("js");
})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
    return (
        // The theme script changes <html>'s classes before React hydrates
        <html lang="en" className={`${inter.variable} ${mono.variable}`} suppressHydrationWarning>
            <head>
                <script dangerouslySetInnerHTML={{ __html: themeScript }} />
            </head>
            <body id="top" className="flex min-h-dvh flex-col">
                <a
                    href="#main"
                    className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-surface focus:px-3 focus:py-2 focus:text-sm"
                >
                    Skip to content
                </a>
                <AuthProvider>
                    <Header />
                    <main id="main" className="flex-1">{children}</main>
                    <Footer />
                    <ResumeDialog />
                    <ChatPanel />
                    <PageEffects />
                </AuthProvider>
                <JsonLd data={personJsonLd(site.title, site.description, "/", profile.src)} />
                <Analytics />
            </body>
        </html>
    );
}
