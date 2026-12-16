import type { JSONContent } from "@tiptap/react";
import { api } from "./api";
export type Article = {
    id: string;
    title: string;
    description: string;
    tags: string[];
    words: number;
    published: string;
    updated: string;
    section: "blog" | "community";
    owner: string;
    author: string;
};
export type Post = Article & { body: JSONContent };
export type Draft = Post & { state: string; changed: boolean; version: number };
export type Workspace = {
    role: string;
    posts: Draft[];
    requests: { id: string; name: string; status: string }[];
    moderation: (Article & { state: string })[];
};
export const blogApi = <T>(path: string, options: Parameters<typeof api>[1] = {}) =>
    api<T>("/publishing/" + path, { cache: "no-store", ...options });
export const sectionPath = (section: Article["section"]) => section === "blog" ? "/blogs" : "/community";
export const href = (p: Article) => sectionPath(p.section) + "/" + p.id;
export const minutes = (p: Article) => Math.max(1, Math.round(p.words / 220));
export const list = (filter = "") => blogApi<Article[]>("articles?" + filter);
