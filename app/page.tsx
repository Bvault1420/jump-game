"use client";

import { useEffect, useState } from "react";
import FeedCard from "@/components/FeedCard";
import type { GameFeedItem } from "@/lib/types";
import { isSupabaseConfigured } from "@/lib/supabaseClient";

/**
 * TikTok-style game feed — sorted by popularity (likes) then date.
 */
export default function FeedPage() {
  const [games, setGames] = useState<GameFeedItem[]>([]);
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

        const data: GameFeedItem[] = await res.json();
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
    <div className="mx-auto max-w-2xl">
      <header className="mb-8 animate-fade-in-up">
        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Game Feed
        </h1>
        <p className="mt-2 text-zinc-400">
          Top mini-games — like, comment, play. Sorted by hype.
        </p>
      </header>

      {!isSupabaseConfigured() && (
        <div className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          Add Supabase keys to <code className="text-amber-100">.env.local</code>{" "}
          and run <code className="text-amber-100">lib/database.sql</code> (Day 4
          section for likes & comments).
        </div>
      )}

      {loading && (
        <div className="space-y-6">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-64 rounded-3xl border border-white/5 bg-zinc-900/40 animate-pulse"
            />
          ))}
        </div>
      )}

      {error && !loading && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {!loading && !error && games.length === 0 && (
        <div className="rounded-3xl border border-dashed border-white/15 bg-zinc-900/30 p-12 text-center">
          <p className="text-xl text-zinc-300">No games yet.</p>
          <p className="mt-2 text-sm text-zinc-500">
            Be the first creator — head to Create!
          </p>
        </div>
      )}

      {!loading && games.length > 0 && (
        <div className="stagger-children flex flex-col gap-8">
          {games.map((game, index) => (
            <FeedCard key={game.id} game={game} index={index} />
          ))}
        </div>
      )}
    </div>
  );
}
