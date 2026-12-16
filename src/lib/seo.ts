import type { Metadata } from "next";
import { roles } from "@/data/experience";
import { contactChannels, site } from "@/data/site";
import { skillCategories } from "@/data/skills";
import { siteUrl } from "./site-url";

interface PageSeo {
    title?: string;
    description?: string;
    /** Site path of the page, for its canonical URL */
    path: string;
    noindex?: boolean;
}

/** Metadata for a page: title, description, canonical URL, social cards and robots. */
export function pageMetadata({ title = site.title, description = site.description, path, noindex = false }: PageSeo): Metadata {
    return {
        title: { absolute: title },
        description,
        alternates: { canonical: path },
        robots: noindex ? { index: false, follow: true } : { index: true, follow: true, "max-image-preview": "large" },
        openGraph: {
            type: "profile",
            siteName: site.name,
            locale: site.locale,
            title,
            description,
            url: path,
            firstName: site.name.split(" ")[0],
            lastName: site.name.split(" ").at(-1),
            images: [{ url: "/og.png", width: 1200, height: 630, alt: `${site.name} · ${site.role}` }],
        },
        twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
    };
}

/** schema.org data describing the person and the site, for search engines. */
export function personJsonLd(title: string, description: string, path: string, photo?: string) {
    const base = siteUrl();
    const at = (p: string) => (base ? new URL(p, base).href : undefined);

    // Only link profiles that are filled in, not the placeholders
    const sameAs = [
        site.githubUrl,
        ...contactChannels.filter((c) => c.icon === "linkedin" && c.href.includes("/in/")).map((c) => c.href),
    ];
    const currentRole = roles.find((role) => role.current);

    const person = {
        "@type": "Person",
        "@id": base ? `${at("/")}#person` : "#person",
        name: site.name,
        jobTitle: site.role,
        description: site.description,
        ...(base && { url: at("/"), image: photo && at(photo) }),
        address: { "@type": "PostalAddress", addressLocality: site.location.city, addressCountry: site.location.countryCode },
        homeLocation: { "@type": "Place", name: `${site.location.city}, ${site.location.country}` },
        ...(currentRole && { worksFor: { "@type": "Organization", name: currentRole.company } }),
        knowsAbout: skillCategories.flatMap((category) => category.skills),
        sameAs,
    };

    return {
        "@context": "https://schema.org",
        "@graph": [
            { "@type": "ProfilePage", name: title, description, ...(base && { url: at(path) }), mainEntity: person },
            { "@type": "WebSite", name: site.name, ...(base && { url: at("/") }), inLanguage: "en" },
        ],
    };
}
