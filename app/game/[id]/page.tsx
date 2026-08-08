"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import CodeBlock from "@/components/CodeBlock";
import CommentSection from "@/components/CommentSection";
import LikeButton from "@/components/LikeButton";
import type { Game } from "@/lib/types";

interface GameDetail extends Game {
  creator_name: string;
  comment_count: number;
  liked: boolean;
}

/**
 * Game preview — metadata, likes, comments, code, and play link.
 */
export default function GamePreviewPage() {
  const params = useParams();
  const id = params.id as string;
  const [game, setGame] = useState<GameDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/games/${id}`);
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error ?? "Game not found");
        setGame(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load");
      } finally {
        setLoading(false);
      }
    }
    if (id) load();
  }, [id]);

  if (loading) {
    return <p className="py-12 text-center text-zinc-500">Loading game…</p>;
  }

  if (error || !game) {
    return (
      <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-red-300">
        {error ?? "Game not found"}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl animate-fade-in-up">
      <header className="mb-8">
        <Link
          href="/"
          className="text-sm text-zinc-500 transition-colors hover:text-zinc-300"
        >
          ← Back to Feed
        </Link>

        <div className="mt-4 rounded-2xl border border-white/10 bg-gradient-to-br from-violet-600/20 to-zinc-900/80 p-6 sm:p-8">
          <p className="text-sm font-medium text-violet-300">
            @{game.creator_name}
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {game.title}
          </h1>
          <p className="mt-3 text-zinc-300 leading-relaxed">{game.description}</p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <LikeButton
              gameId={game.id}
              initialLikes={game.likes}
              initialLiked={game.liked}
              onUpdate={(liked, likes) =>
                setGame((g) => (g ? { ...g, liked, likes } : g))
              }
            />
            <span className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-zinc-300">
              💬 {game.comment_count} comments
            </span>
            <time className="text-xs text-zinc-500">
              {new Date(game.created_at).toLocaleDateString()}
            </time>
          </div>
        </div>
      </header>

      <div className="mb-8 flex flex-col gap-3 sm:flex-row">
        <Link
          href={`/game/${game.id}/play`}
          className="rounded-xl bg-violet-500 px-8 py-3 text-center text-sm font-bold text-white transition-all hover:bg-violet-400 hover:scale-[1.02]"
        >
          ▶ Play Game
        </Link>
        <Link
          href="/create"
          className="rounded-xl border border-white/15 bg-white/5 px-6 py-3 text-center text-sm font-semibold text-white transition-all hover:bg-white/10"
        >
          Create another
        </Link>
      </div>

      <section className="mb-8">
        <CommentSection gameId={game.id} />
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-400">
          Generated code
        </h2>
        <CodeBlock code={game.code} />
      </section>
    </div>
  );
}
