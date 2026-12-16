/**
 * Everything the portfolio says about its owner, as Markdown. Published at
 * /assistant-profile.md for the "Ask about me" assistant in the API (portfolio-api), which
 * answers only from it: the site's data files stay the single source of truth.
 */
import { aiExplorations } from "@/data/ai";
import { certifications, roles } from "@/data/experience";
import { projects } from "@/data/projects";
import { availability, contactChannels, site } from "@/data/site";
import { skillCategories } from "@/data/skills";

const list = (items: string[]) => items.map((item) => `- ${item}`).join("\n");

export function buildProfile(): string {
    const firstName = site.name.split(" ")[0];

    const experience = roles
        .map((role) =>
            [
                `### ${role.title}, ${role.company} (${role.period}${role.current ? ", current" : ""})`,
                `Project: ${role.project}`,
                list(role.notes),
                `Technologies: ${role.tags.join(", ")}`,
            ].join("\n"),
        )
        .join("\n\n");

    const work = projects
        .map((project) =>
            [
                `### ${project.title} (${project.category})`,
                project.summary,
                `Highlight: ${project.highlight}. Context: ${project.context}.`,
                `Technologies: ${project.tags.join(", ")}`,
                `Page on this site: /projects/${project.slug}`,
                project.href && `Link: ${project.href}`,
                project.repo && `Source: ${project.repo}`,
            ]
                .filter(Boolean)
                .join("\n"),
        )
        .join("\n\n");

    return [
        `# ${site.name}`,
        `${site.role}, based in ${site.location.city}, ${site.location.country}. ${site.stats.value} ${site.stats.label}.`,
        site.tagline + ".",
        `Focus areas: ${site.stats.focus.join(", ")}.`,
        "",
        "## Availability",
        `${availability.detail} Open to new roles.`,
        "",
        "## Contact",
        list(contactChannels.map((channel) => `${channel.label}: ${channel.value} (${channel.href})`)),
        `Resume (PDF): ${site.resumeUrl}`,
        "",
        "## Experience",
        experience,
        "",
        "## Projects",
        work,
        "",
        "## Skills",
        list(skillCategories.map((category) => `${category.name}: ${category.skills.join(", ")}`)),
        "",
        `## Generative AI ${firstName} uses in production`,
        list(aiExplorations.map((item) => `${item.title} (${item.label}): ${item.description}`)),
        "",
        "## Certifications",
        list(certifications.map((cert) => `${cert.name} (${cert.issuer})`)),
        "",
        "## Pages on this site",
        "/ (home), /projects, /experience, /skills, /blogs, /community, /contact",
    ].join("\n");
}
