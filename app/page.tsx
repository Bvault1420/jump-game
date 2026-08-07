"use client";

import { useEffect, useState } from "react";
import GameCard from "@/components/GameCard";
import type { Game } from "@/lib/types";
import { isSupabaseConfigured } from "@/lib/supabaseClient";

/**
 * Feed page — loads games from /api/games/list and displays them as cards.
 */
export default function FeedPage() {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadGames() {
      try {
        const res = await fetch("/api/games/list");

        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error ?? "Failed to load games");
        }

        const data: Game[] = await res.json();
        setGames(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
      } finally {
        setLoading(false);
      }
    }

    loadGames();
  }, []);

  return (
    <div>
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Game Feed
        </h1>
        <p className="mt-2 text-zinc-400">
          Scroll through mini-games — swipe, play, repeat.
        </p>
      </header>

      {!isSupabaseConfigured() && (
        <div className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          Add your Supabase keys to <code className="text-amber-100">.env.local</code>{" "}
          and run the SQL in <code className="text-amber-100">lib/database.sql</code>{" "}
          to load real games.
        </div>
      )}

      {loading && (
        <p className="text-center text-zinc-500 py-12">Loading games…</p>
      )}

      {error && !loading && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {!loading && !error && games.length === 0 && (
        <div className="rounded-2xl border border-dashed border-white/15 bg-zinc-900/30 p-10 text-center">
          <p className="text-lg text-zinc-300">No games yet.</p>
          <p className="mt-2 text-sm text-zinc-500">
            Create the first mini-game on the Create page!
          </p>
        </div>
      )}

      {!loading && games.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {games.map((game) => (
            <GameCard
              key={game.id}
              id={game.id}
              title={game.title}
              description={game.description}
              likes={game.likes}
            />
          ))}
        </div>
      )}
    </div>
  );
}
