"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import CommentSection from "@/components/CommentSection";
import GamePlayer from "@/components/GamePlayer";
import LikeButton from "@/components/LikeButton";
import type { Game } from "@/lib/types";

interface GameDetail extends Game {
  creator_name: string;
  comment_count: number;
  liked: boolean;
}

/**
 * Game viewer — play mini-game with like & comment actions.
 */
export default function GamePlayPage() {
  const params = useParams();
  const id = params.id as string;
  const [game, setGame] = useState<GameDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showComments, setShowComments] = useState(false);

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

  const hasRunnableCode =
    game.code && !game.code.startsWith("// TODO: KI-Code");

  return (
    <div className="mx-auto max-w-4xl animate-fade-in-up">
      {/* Viewer header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href={`/game/${game.id}`}
            className="text-sm text-zinc-500 hover:text-zinc-300"
          >
            ← Preview
          </Link>
          <h1 className="mt-1 text-xl font-bold text-white sm:text-2xl">
            {game.title}
          </h1>
          <p className="text-sm text-zinc-400">@{game.creator_name}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <LikeButton
            gameId={game.id}
            initialLikes={game.likes}
            initialLiked={game.liked}
            variant="pill"
            onUpdate={(liked, likes) =>
              setGame((g) => (g ? { ...g, liked, likes } : g))
            }
          />
          <button
            type="button"
            onClick={() => setShowComments((v) => !v)}
            className="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-white/10 hover:scale-105"
          >
            💬 {game.comment_count}
          </button>
        </div>
      </div>

      {/* Game stage */}
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-zinc-900/50 shadow-2xl shadow-violet-500/5">
        {hasRunnableCode ? (
          <GamePlayer code={game.code} />
        ) : (
          <div className="p-10 text-center">
            <p className="text-lg text-zinc-300">
              Hier wird später das echte Mini-Game ausgeführt.
            </p>
            <pre className="mt-6 overflow-x-auto rounded-xl bg-zinc-950 p-4 text-left text-xs text-zinc-400">
              {game.code}
            </pre>
          </div>
        )}
      </div>

      {/* Collapsible comments panel */}
      {showComments && (
        <div className="mt-6 animate-fade-in-up">
          <CommentSection gameId={game.id} compact />
        </div>
      )}

      <div className="mt-6 flex gap-3">
        <Link
          href="/"
          className="rounded-xl border border-white/15 px-4 py-2 text-sm text-zinc-300 transition-colors hover:bg-white/5"
        >
          Feed
        </Link>
        <Link
          href={`/game/${game.id}#comments`}
          className="rounded-xl border border-white/15 px-4 py-2 text-sm text-zinc-300 transition-colors hover:bg-white/5"
        >
          All comments
        </Link>
        <Link
          href="/create"
          className="rounded-xl border border-white/15 px-4 py-2 text-sm text-zinc-300 transition-colors hover:bg-white/5"
        >
          Create new
        </Link>
      </div>
    </div>
  );
}
