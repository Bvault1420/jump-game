"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import GamePlayer from "@/components/GamePlayer";
import type { Game } from "@/lib/types";

/**
 * Game play page — runs generated code in a sandboxed iframe.
 */
export default function GamePlayPage() {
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

  const hasRunnableCode =
    game.code && !game.code.startsWith("// TODO: KI-Code");

  return (
    <div className="mx-auto max-w-3xl">
      <header className="mb-6">
        <Link
          href={`/game/${game.id}`}
          className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors"
        >
          ← Back to preview
        </Link>
        <h1 className="mt-4 text-2xl font-bold text-white">{game.title}</h1>
        <p className="mt-1 text-sm text-zinc-400">{game.description}</p>
      </header>

      {hasRunnableCode ? (
        <GamePlayer code={game.code} />
      ) : (
        <div className="rounded-2xl border border-dashed border-white/15 bg-zinc-900/30 p-10 text-center">
          <p className="text-lg text-zinc-300">
            Hier wird später das echte Mini-Game ausgeführt.
          </p>
          <p className="mt-2 text-sm text-zinc-500">
            This game has no generated code yet. Create a new one with the AI
            Game Creator.
          </p>
          <pre className="mt-6 overflow-x-auto rounded-xl bg-zinc-950 p-4 text-left text-xs text-zinc-400">
            {game.code}
          </pre>
        </div>
      )}

      <div className="mt-6 flex gap-3">
        <Link
          href="/"
          className="rounded-xl border border-white/15 px-4 py-2 text-sm text-zinc-300 hover:bg-white/5"
        >
          Feed
        </Link>
        <Link
          href="/create"
          className="rounded-xl border border-white/15 px-4 py-2 text-sm text-zinc-300 hover:bg-white/5"
        >
          Create new
        </Link>
      </div>
    </div>
  );
}
