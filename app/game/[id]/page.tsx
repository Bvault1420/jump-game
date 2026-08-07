"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import CodeBlock from "@/components/CodeBlock";
import type { Game } from "@/lib/types";

/**
 * Game preview — metadata, code snippet, and link to play.
 */
export default function GamePreviewPage() {
  const params = useParams();
  const id = params.id as string;
  const [game, setGame] = useState<Game | null>(null);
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
    return (
      <p className="py-12 text-center text-zinc-500">Loading game…</p>
    );
  }

  if (error || !game) {
    return (
      <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-red-300">
        {error ?? "Game not found"}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <header className="mb-8">
        <Link
          href="/"
          className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors"
        >
          ← Back to Feed
        </Link>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-white">
          {game.title}
        </h1>
        <p className="mt-2 text-zinc-400">{game.description}</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-zinc-800 px-3 py-1 text-sm text-zinc-300">
            ❤️ {game.likes} likes
          </span>
          <span className="text-xs text-zinc-500">
            Created {new Date(game.created_at).toLocaleDateString()}
          </span>
        </div>
      </header>

      <div className="mb-8 flex flex-col gap-3 sm:flex-row">
        <Link
          href={`/game/${game.id}/play`}
          className="rounded-xl bg-violet-500 px-6 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-violet-400"
        >
          Play Game
        </Link>
        <Link
          href="/create"
          className="rounded-xl border border-white/15 bg-white/5 px-6 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-white/10"
        >
          Create another
        </Link>
      </div>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-400">
          Generated code
        </h2>
        <p className="mb-4 text-sm text-zinc-500">
          Preview of the dummy game script. An AI API will replace this
          generator later.
        </p>
        <CodeBlock code={game.code} />
      </section>
    </div>
  );
}
