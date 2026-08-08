"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Comment } from "@/lib/types";
import { cn } from "@/lib/utils";

interface CommentSectionProps {
  gameId: string;
  /** Collapsed mode for play page sidebar */
  compact?: boolean;
}

/**
 * Comment list + post form for a game.
 */
export default function CommentSection({
  gameId,
  compact = false,
}: CommentSectionProps) {
  const router = useRouter();
  const [comments, setComments] = useState<Comment[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchComments() {
      try {
        const res = await fetch(`/api/comments/list?gameId=${gameId}`);
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error ?? "Failed to load comments");
        if (!cancelled) setComments(data);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    // Reset UI when switching games
    void Promise.resolve().then(() => {
      if (!cancelled) {
        setLoading(true);
        setError(null);
      }
    });
    fetchComments();

    return () => {
      cancelled = true;
    };
  }, [gameId]);

  async function reloadComments() {
    const res = await fetch(`/api/comments/list?gameId=${gameId}`);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error ?? "Failed to load comments");
    setComments(data);
  }

  async function handlePost(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;

    setPosting(true);
    setError(null);

    try {
      const res = await fetch("/api/comments/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameId, text }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        if (res.status === 401) {
          router.push("/login");
          return;
        }
        throw new Error(data.error ?? "Failed to post comment");
      }

      setText("");
      await reloadComments();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to post");
    } finally {
      setPosting(false);
    }
  }

  return (
    <section
      id="comments"
      className={cn(
        "rounded-2xl border border-white/10 bg-zinc-900/50",
        compact ? "p-4" : "p-6"
      )}
    >
      <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-400">
        Comments ({comments.length})
      </h2>

      <form onSubmit={handlePost} className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a comment…"
          maxLength={500}
          className="flex-1 rounded-xl border border-white/10 bg-zinc-950 px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500 transition-colors"
        />
        <button
          type="submit"
          disabled={posting || !text.trim()}
          className="rounded-xl bg-violet-500 px-5 py-3 text-sm font-semibold text-white transition-all hover:bg-violet-400 hover:scale-[1.02] disabled:opacity-50"
        >
          {posting ? "Posting…" : "Post"}
        </button>
      </form>

      {error && (
        <p className="mt-3 text-sm text-red-400">{error}</p>
      )}

      {loading && (
        <p className="mt-4 text-sm text-zinc-500">Loading comments…</p>
      )}

      {!loading && comments.length === 0 && (
        <p className="mt-4 text-sm text-zinc-500">
          No comments yet — start the conversation!
        </p>
      )}

      <ul className="mt-4 space-y-3">
        {comments.map((comment) => (
          <li
            key={comment.id}
            className="rounded-xl bg-zinc-950/60 px-4 py-3 transition-colors hover:bg-zinc-950"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-violet-300">
                {comment.author_name}
              </span>
              <time className="text-xs text-zinc-500">
                {new Date(comment.created_at).toLocaleString()}
              </time>
            </div>
            <p className="mt-1 text-sm text-zinc-300">{comment.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
