"use client";
import {
    Node,
    EditorContent,
    useEditor,
    ReactNodeViewRenderer,
    NodeViewWrapper,
    type NodeViewProps,
    type Editor as TipEditor,
} from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { TableKit } from "@tiptap/extension-table";
import Image from "@tiptap/extension-image";
import { useState, useRef, useEffect } from "react";
import { type Draft, blogApi } from "@/lib/publishing";
import { useAuth } from "../account/AuthProvider";
import { Body, Picture } from "./Body";

function ImageView({ node, updateAttributes }: NodeViewProps) {
    return (
        <NodeViewWrapper>
            <Picture src={node.attrs.src} caption={node.attrs.alt || ""} preview />
            <input
                className="field"
                placeholder="Image caption"
                aria-label="Image caption"
                value={node.attrs.alt || ""}
                onChange={(e) => updateAttributes({ alt: e.target.value })}
            />
        </NodeViewWrapper>
    );
}
const box = (name: string) =>
    Node.create({
        name,
        group: "block",
        content: "block+",
        defining: true,
        addAttributes() {
            return { label: { default: "Details" } };
        },
        renderHTML({ HTMLAttributes }) {
            return ["div", { "data-box": name, label: HTMLAttributes.label }, 0];
        },
    });
const extensions = [
    StarterKit.configure({ heading: { levels: [2, 3, 4] } }),
    TableKit,
    Image.extend({
        addNodeView() {
            return ReactNodeViewRenderer(ImageView);
        },
    }),
    box("callout"),
    box("fold"),
];
export default function Editor({ initial, close }: { initial: Draft; close: () => void }) {
    const { token } = useAuth();
    const [draft, setDraft] = useState(initial),
        [message, show] = useState(""),
        [preview, setPreview] = useState(false),
        [busy, setBusy] = useState(false),
        [dirty, setDirty] = useState(false),
        [slash, setSlash] = useState("");
    const input = useRef<HTMLInputElement>(null),
        version = useRef(initial.version),
        latest = useRef(initial),
        saving = useRef(false);
    function change(values: Partial<Draft>) {
        latest.current = { ...latest.current, ...values };
        setDraft(latest.current);
        setDirty(true);
        show("Unsaved changes");
    }
    async function save(publish = false) {
        if (saving.current) return false;
        saving.current = true;
        setBusy(true);
        show("Saving…");
        const current = latest.current;
        try {
            const result = await blogApi<Draft>("draft/" + initial.id + "?publish=" + publish, {
                method: "PUT",
                token: await token(),
                body: JSON.stringify({ ...current, version: version.current }),
            });
            version.current = result.version;
            const clean = current === latest.current;
            if (!clean) setDraft({ ...latest.current });
            setDirty(!clean);
            show(clean ? (publish ? "Published" : "Draft saved") : "Unsaved changes");
            if (publish && clean) close();
            return clean;
        } catch (e) {
            show((e as Error).message);
            return false;
        } finally {
            saving.current = false;
            setBusy(false);
        }
    }
    useEffect(() => {
        if (!dirty) return;
        const timer = setTimeout(() => void save(), 1400);
        const prevent = (e: BeforeUnloadEvent) => e.preventDefault();
        window.addEventListener("beforeunload", prevent);
        return () => {
            clearTimeout(timer);
            window.removeEventListener("beforeunload", prevent);
        };
    }, [draft, dirty]);
    function updateSlash(editor: TipEditor) {
        const { $from, empty } = editor.state.selection;
        const line = $from.parent.textContent;
        setSlash(
            empty && $from.parent.type.name === "paragraph" && $from.parentOffset === line.length && /^\/[a-z]*$/i.test(line)
                ? line
                : "",
        );
    }
    const editor = useEditor({
        immediatelyRender: false,
        extensions,
        content: initial.body,
        onUpdate: ({ editor }) => {
            change({ body: editor.getJSON() });
            updateSlash(editor);
        },
        onSelectionUpdate: ({ editor }) => updateSlash(editor),
        editorProps: {
            attributes: { class: "prose-post min-h-80 outline-none py-5", "aria-label": "Article text" },
            handlePaste: (_, e) => handleImage(e.clipboardData?.files[0]),
            handleDrop: (_, e) => handleImage(e.dataTransfer?.files[0]),
        },
    });
    function handleImage(file?: File) {
        if (!file) return false;
        if (file.size > 3000000 || !["image/jpeg", "image/png"].includes(file.type)) {
            show("Choose a JPEG or PNG up to 3 MB.");
            return true;
        }
        const reader = new FileReader();
        reader.onload = async () => {
            try {
                const src = await blogApi<string>("images/" + initial.id, {
                    method: "POST",
                    token: await token(),
                    body: JSON.stringify({ data: String(reader.result).split(",")[1] }),
                });
                editor?.chain().focus().setImage({ src, alt: "" }).run();
            } catch (e) {
                show((e as Error).message);
            }
        };
        reader.readAsDataURL(file);
        return true;
    }
    if (!editor) return <p>Loading editor…</p>;
    const tools: Record<string, (e: TipEditor) => unknown> = {
        Bold: (e) => e.chain().focus().toggleBold().run(),
        Italic: (e) => e.chain().focus().toggleItalic().run(),
        Underline: (e) => e.chain().focus().toggleUnderline().run(),
        Heading: (e) => e.chain().focus().toggleHeading({ level: 2 }).run(),
        List: (e) => e.chain().focus().toggleBulletList().run(),
        Numbered: (e) => e.chain().focus().toggleOrderedList().run(),
        Quote: (e) => e.chain().focus().toggleBlockquote().run(),
        Link: (e) => {
            const href = prompt("Link URL (https://)");
            if (href && /^https?:\/\//i.test(href)) e.chain().focus().setLink({ href }).run();
        },
        Code: (e) => e.chain().focus().toggleCodeBlock({ language: "typescript" }).run(),
        Mermaid: (e) => e.chain().focus().setCodeBlock({ language: "mermaid" }).run(),
        Math: (e) => e.chain().focus().setCodeBlock({ language: "math" }).run(),
        Callout: (e) => e.chain().focus().toggleWrap("callout").run(),
        Details: (e) =>
            e
                .chain()
                .focus()
                .toggleWrap("fold", { label: prompt("Section title") || "Details" })
                .run(),
        Image: () => input.current?.click(),
        Table: (e) => e.chain().focus().insertTable({ rows: 3, cols: 3 }).run(),
        Undo: (e) => e.chain().focus().undo().run(),
        Redo: (e) => e.chain().focus().redo().run(),
    };
    function useTool(name: string) {
        if (slash) {
            editor!
                .chain()
                .focus()
                .deleteRange({ from: editor!.state.selection.from - slash.length, to: editor!.state.selection.from })
                .run();
            setSlash("");
        }
        tools[name](editor!);
    }
    return (
        <section className="grid gap-5 min-w-0">
            <div className="flex gap-3 items-center flex-wrap">
                <button
                    className="writer-link mr-auto"
                    disabled={busy}
                    onClick={async () => {
                        if (!dirty || (await save())) close();
                    }}
                >
                    ← Dashboard
                </button>
                <button className="writer-btn" onClick={() => setPreview(!preview)}>
                    {preview ? "Write" : "Preview"}
                </button>
                <button className="writer-btn" disabled={busy || !dirty} onClick={() => save()}>
                    Save draft
                </button>
                {initial.state !== "removed" && (
                    <button className="writer-btn primary" disabled={busy} onClick={() => save(true)}>
                        {initial.state === "published" ? "Publish changes" : "Publish"}
                    </button>
                )}
            </div>
            <div className="flex flex-wrap gap-2 justify-between text-sm text-muted">
                <span>
                    {initial.state === "published"
                        ? "Your edits stay private until you publish changes."
                        : initial.state === "removed"
                          ? "Removed by admin. You can still edit your draft."
                          : "Private draft"}
                </span>
                <span role="status">{message}</span>
            </div>
            {preview && (
                <>
                    <h1 className="text-4xl">{draft.title}</h1>
                    <Body doc={draft.body} preview />
                </>
            )}
            <div className={preview ? "hidden" : "grid gap-5 min-w-0"}>
                <input
                    className="field text-3xl"
                    placeholder="Article title"
                    aria-label="Title"
                    maxLength={180}
                    value={draft.title}
                    onChange={(e) => change({ title: e.target.value })}
                />
                <textarea
                    className="field"
                    placeholder="Short summary"
                    aria-label="Summary"
                    maxLength={500}
                    value={draft.description}
                    onChange={(e) => change({ description: e.target.value })}
                />
                <input
                    className="field"
                    placeholder="Tags, separated by commas"
                    aria-label="Tags"
                    defaultValue={draft.tags.join(", ")}
                    onChange={(e) =>
                        change({
                            tags: [
                                ...new Set(
                                    e.target.value
                                        .split(",")
                                        .map((t) => t.trim())
                                        .filter(Boolean),
                                ),
                            ],
                        })
                    }
                />
                <input
                    hidden
                    ref={input}
                    type="file"
                    accept="image/jpeg,image/png"
                    onChange={(e) => {
                        handleImage(e.target.files?.[0]);
                        e.target.value = "";
                    }}
                />
                <div className="tools writer-toolbar md:sticky top-24 z-10 bg-surface py-2">
                    {Object.keys(tools)
                        .filter((k) => !slash || k.toLowerCase().startsWith(slash.slice(1).toLowerCase()))
                        .map((name) => (
                            <button key={name} onClick={() => useTool(name)}>
                                {slash ? "/" : ""}
                                {name}
                            </button>
                        ))}
                    <select
                        aria-label="Code language"
                        defaultValue=""
                        onChange={(e) => {
                            editor.chain().focus().setCodeBlock({ language: e.target.value }).run();
                            e.target.value = "";
                        }}
                    >
                        <option disabled value="">
                            Language
                        </option>
                        {[
                            "text",
                            "java",
                            "python",
                            "typescript",
                            "javascript",
                            "sql",
                            "bash",
                            "json",
                            "go",
                            "rust",
                            "html",
                            "css",
                            "yaml",
                            "mermaid",
                            "math",
                        ].map((l) => (
                            <option key={l}>{l}</option>
                        ))}
                    </select>
                    <button onClick={() => editor.chain().focus().addRowAfter().run()}>+ Row</button>
                    <button onClick={() => editor.chain().focus().addColumnAfter().run()}>+ Column</button>
                    <button onClick={() => editor.chain().focus().deleteRow().run()}>− Row</button>
                    <button onClick={() => editor.chain().focus().deleteColumn().run()}>− Column</button>
                </div>
                <p className="text-muted text-sm">
                    Type / on an empty line to choose a block. Use Preview to check diagrams and equations.
                </p>
                <EditorContent className="editor-area min-w-0 overflow-auto" editor={editor} />
            </div>
        </section>
    );
}
