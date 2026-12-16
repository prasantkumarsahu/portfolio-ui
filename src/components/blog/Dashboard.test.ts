// @vitest-environment jsdom
import { createElement, act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import Dashboard from "./Dashboard";

const { api, auth } = vi.hoisted(() => ({
    api: vi.fn(),
    auth: { ready: true, account: { id: "writer" }, token: async () => "sample" },
}));
vi.mock("../account/AuthProvider", () => ({ useAuth: () => auth }));
vi.mock("@/lib/publishing", () => ({ blogApi: api, href: (p: { id: string }) => "/community/" + p.id }));
let root: Root;
let host: HTMLDivElement;
const workspace = {
    role: "approved",
    posts: [
        { id: "1", title: "Draft one", state: "draft", words: 8, tags: ["Java"] },
        { id: "2", title: "New changes", state: "published", changed: true, words: 4, tags: [] },
        { id: "3", title: "Public post", state: "published", changed: false, words: 2, tags: [] },
    ],
    requests: [],
    moderation: [],
};
beforeEach(() => {
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    host = document.createElement("div");
    document.body.append(host);
    root = createRoot(host);
    api.mockReset().mockResolvedValue(workspace);
});
afterEach(async () => {
    await act(async () => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
});
async function render() {
    await act(async () => root.render(createElement(Dashboard)));
}
async function click(prefix: string) {
    const button = Array.from(host.querySelectorAll("button")).find((b) => b.textContent?.startsWith(prefix));
    expect(button).toBeDefined();
    await act(async () => button!.click());
}
it("separates private edits from published posts and hides admin tools for writers", async () => {
    await render();
    expect(host.textContent).not.toContain("Moderation");
    await click("Private edits");
    expect(host.textContent).toContain("New changes");
    expect(host.textContent).not.toContain("Public post");
    expect(host.textContent).not.toContain("Draft one");
    await click("Drafts");
    expect(host.textContent).toContain("Draft one");
    expect(host.textContent).not.toContain("Read live");
    await click("Published");
    expect(host.querySelectorAll("article")).toHaveLength(2);
});
it("lets writers search by tag and reset the list", async () => {
    await render();
    const input = host.querySelector("input")!;
    async function type(value: string) {
        await act(async () => {
            Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, value);
            input.dispatchEvent(new Event("input", { bubbles: true }));
        });
    }
    await type("java");
    expect(host.querySelectorAll("article")).toHaveLength(1);
    await type("missing");
    await click("Clear search");
    expect(host.querySelectorAll("article")).toHaveLength(3);
});
it("shows the pending state without an editor after applying", async () => {
    api.mockResolvedValueOnce({ ...workspace, role: "none" })
        .mockResolvedValueOnce(true)
        .mockResolvedValueOnce({ ...workspace, role: "pending" });
    await render();
    await click("Request author access");
    expect(api).toHaveBeenCalledWith("apply", expect.objectContaining({ method: "POST" }));
    expect(host.textContent).toContain("Request in review");
    expect(host.textContent).not.toContain("New article");
});
it("shows requests first and allows cancelling a revocation", async () => {
    api.mockResolvedValue({
        ...workspace,
        role: "admin",
        requests: [
            { id: "1", name: "Alex", status: "approved" },
            { id: "2", name: "Sam", status: "pending" },
        ],
    });
    vi.stubGlobal(
        "confirm",
        vi.fn(() => false),
    );
    await render();
    await click("Authors");
    expect(host.querySelector(".writer-row")?.textContent).toContain("Sam");
    await click("Revoke access");
    expect(api).toHaveBeenCalledTimes(1);
});
