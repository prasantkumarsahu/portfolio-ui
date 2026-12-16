import { describe, expect, it } from "vitest";
import { roles } from "../data/experience";
import { projects } from "../data/projects";
import { availability, site } from "../data/site";
import { skillCategories } from "../data/skills";
import { buildProfile } from "./profile";

describe("buildProfile", () => {
    const profile = buildProfile();

    it("covers every role, project and skill category on the site", () => {
        for (const role of roles) expect(profile).toContain(role.company);
        for (const project of projects) {
            expect(profile).toContain(project.title);
            expect(profile).toContain(`/projects/${project.slug}`);
        }
        for (const category of skillCategories) expect(profile).toContain(category.name);
    });

    it("lists the blog among the site's pages", () => {
        expect(profile).toContain("/blogs");
    });

    it("includes availability and contact details", () => {
        expect(profile).toContain(availability.detail);
        expect(profile).toContain(site.name);
        expect(profile).toMatch(/Email: \S+@\S+/);
    });
});
