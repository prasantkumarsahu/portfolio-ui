"use client";

import { Heart, Loader2, MessageSquare, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/posts";
import Avatar from "../account/Avatar";
import { useAuth } from "../account/AuthProvider";
import Button from "../ui/Button";
import { cn } from "../ui/cn";

interface Comment {
    id: string;
    author_name: string;
    author_avatar: string | null;
    body: string;
    created_at: string;
    mine: boolean;
}

interface Likes {
    count: number;
    liked: boolean;
}

const MAX_COMMENT = 2000;

/** Likes and comments under a post, served by the API. */
export default function BlogEngagement({ slug }: { slug: string }) {
    const { ready, account, token, openSignIn } = useAuth();
    const [likes, setLikes] = useState<Likes | null>(null);
    const [comments, setComments] = useState<Comment[] | null>(null);
    const [loadError, setLoadError] = useState(false);
    const [draft, setDraft] = useState("");
    const [busy, setBusy] = useState<"like" | "comment" | null>(null);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        const auth = await token();
        try {
            const [l, c] = await Promise.all([
                api<Likes>(`/posts/${slug}/likes`, { token: auth }),
                api<Comment[]>(`/posts/${slug}/comments`, { token: auth }),
            ]);
            setLikes(l);
            setComments(c);
            setLoadError(false);
        } catch {
            setLoadError(true);
        }
    }, [slug, token]);

    // Reload when the visitor signs in or out, so "liked" and "mine" are theirs
    useEffect(() => {
        if (ready) void load();
    }, [ready, account?.id, load]);

    const toggleLike = async () => {
        if (!account) return openSignIn("Sign in to like posts.");
        setBusy("like");
        setError(null);
        try {
            setLikes(await api<Likes>(`/posts/${slug}/like`, { method: likes?.liked ? "DELETE" : "PUT", token: await token() }));
        } catch (caught) {
            setError(caught instanceof Error ? caught.message : String(caught));
        } finally {
            setBusy(null);
        }
    };

    const submit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!account) return openSignIn("Sign in to join the conversation.");
        if (!draft.trim()) return;
        setBusy("comment");
        setError(null);
        try {
            const added = await api<Comment>(`/posts/${slug}/comments`, {
                method: "POST",
                body: JSON.stringify({ body: draft }),
                token: await token(),
            });
            setComments((current) => [...(current ?? []), added]);
            setDraft("");
        } catch (caught) {
            setError(caught instanceof Error ? caught.message : String(caught));
        } finally {
            setBusy(null);
        }
    };

    const remove = async (id: string) => {
        if (!window.confirm("Delete this comment?")) return;
        setError(null);
        try {
            await api(`/comments/${id}`, { method: "DELETE", token: await token() });
            setComments((current) => current?.filter((c) => c.id !== id) ?? null);
        } catch (caught) {
            setError(caught instanceof Error ? caught.message : String(caught));
        }
    };

    const count = comments?.length ?? 0;

    return (
        <section aria-labelledby="discussion-title" className="mx-auto flex w-full max-w-180 flex-col gap-6 border-t border-line pt-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 id="discussion-title" className="flex items-center gap-2 text-lg font-medium text-ink">
                    <MessageSquare size={18} className="text-muted" />
                    {comments === null ? "Comments" : `${count} ${count === 1 ? "comment" : "comments"}`}
                </h2>
                <Button
                    onClick={toggleLike}
                    disabled={!ready || busy === "like" || likes === null}
                    aria-pressed={likes?.liked ?? false}
                    className={cn(likes?.liked && "border-accent text-accent-ink")}
                >
                    <Heart size={16} className={cn("transition-transform group-active/btn:scale-125", likes?.liked && "fill-current")} />
                    {likes?.liked ? "Liked" : "Like"}
                    {likes && likes.count > 0 && <span className="text-muted">{likes.count}</span>}
                </Button>
            </div>

            {loadError && (
                <p className="text-sm text-muted">
                    Comments couldn&apos;t be loaded right now.{" "}
                    <button type="button" onClick={() => void load()} className="cursor-pointer text-accent-ink hover:underline">
                        Try again
                    </button>
                </p>
            )}

            {comments && comments.length > 0 && (
                <ol className="flex flex-col gap-5">
                    {comments.map((comment) => (
                        <li key={comment.id} className="flex gap-3">
                            <Avatar name={comment.author_name} src={comment.author_avatar} className="mt-0.5 size-8" />
                            <div className="flex min-w-0 flex-1 flex-col gap-1">
                                <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
                                    <span className="font-medium text-ink">{comment.author_name}</span>
                                    <time dateTime={comment.created_at} className="text-xs text-muted">
                                        {formatDate(new Date(comment.created_at))}
                                    </time>
                                    {(comment.mine || account?.is_admin) && (
                                        <button
                                            type="button"
                                            onClick={() => void remove(comment.id)}
                                            className="ml-auto cursor-pointer text-muted transition-colors hover:text-ink"
                                            aria-label="Delete comment"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    )}
                                </p>
                                <p className="text-[15px] leading-[1.65] break-words whitespace-pre-line text-ink">{comment.body}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            )}

            <form onSubmit={submit} className="flex flex-col gap-3">
                <label htmlFor="comment-body" className="sr-only">
                    Your comment
                </label>
                <textarea
                    id="comment-body"
                    value={draft}
                    onChange={(event) => setDraft(event.target.value.slice(0, MAX_COMMENT))}
                    onFocus={() => ready && !account && openSignIn("Sign in to join the conversation.")}
                    rows={3}
                    placeholder={account ? "Share a thought or a question" : "Sign in to comment"}
                    className="w-full resize-y rounded-lg border border-line bg-canvas px-3 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-muted focus:border-accent"
                />
                {error && (
                    <p role="alert" className="text-sm text-red-600 dark:text-red-400">
                        {error}
                    </p>
                )}
                <div className="flex items-center justify-between gap-3">
                    <span className="text-xs text-muted">
                        {account ? `Commenting as ${account.name}` : "Comments show your name and picture."}
                    </span>
                    <Button type="submit" variant="primary" disabled={busy === "comment" || (Boolean(account) && !draft.trim())}>
                        {busy === "comment" && <Loader2 size={16} className="animate-spin" />}
                        {account ? "Post comment" : "Sign in to comment"}
                    </Button>
                </div>
            </form>
        </section>
    );
}
