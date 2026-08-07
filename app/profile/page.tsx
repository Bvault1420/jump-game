"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import GameCard from "@/components/GameCard";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import type { Game } from "@/lib/types";
import type { User } from "@supabase/supabase-js";

/**
 * Profile page — shows the logged-in user and their created games.
 */
export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      if (!isSupabaseConfigured()) {
        setLoading(false);
        return;
      }

      const { data: authData } = await supabase.auth.getUser();
      setUser(authData.user ?? null);

      if (!authData.user) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch("/api/games/my");
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error ?? "Failed to load games");
        setGames(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  if (!isSupabaseConfigured()) {
    return (
      <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
        Configure Supabase in <code className="text-amber-100">.env.local</code>.
      </div>
    );
  }

  if (!loading && !user) {
    return (
      <div className="mx-auto max-w-md text-center">
        <h1 className="text-2xl font-bold text-white">Your Profile</h1>
        <p className="mt-2 text-zinc-400">Log in to see your games.</p>
        <Link
          href="/login"
          className="mt-6 inline-block rounded-xl bg-violet-500 px-6 py-3 text-sm font-semibold text-white hover:bg-violet-400"
        >
          Login
        </Link>
      </div>
    );
  }

  return (
    <div>
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Your Profile
        </h1>
        <p className="mt-2 text-zinc-400">
          Manage your account and track your creations.
        </p>
      </header>

      <div className="mb-8 flex items-center gap-4 rounded-2xl border border-white/10 bg-zinc-900/50 p-6">
        <div
          className="flex h-16 w-16 items-center justify-center rounded-full bg-violet-500/20 text-2xl"
          aria-hidden="true"
        >
          👤
        </div>
        <div>
          <p className="text-lg font-semibold text-white">
            {user?.email ?? "Player"}
          </p>
          <p className="text-sm text-zinc-400">
            {loading ? "…" : `${games.length} game${games.length === 1 ? "" : "s"} created`}
          </p>
        </div>
      </div>

      {loading && (
        <p className="text-center text-zinc-500 py-8">Loading your games…</p>
      )}

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {!loading && !error && games.length === 0 && (
        <div className="rounded-2xl border border-dashed border-white/15 bg-zinc-900/30 p-10 text-center">
          <p className="text-lg text-zinc-300">No games yet.</p>
          <p className="mt-2 text-sm text-zinc-500">
            Use the AI Game Creator to publish your first mini-game.
          </p>
          <Link
            href="/create"
            className="mt-6 inline-block rounded-xl bg-violet-500 px-6 py-3 text-sm font-semibold text-white hover:bg-violet-400"
          >
            Create a game
          </Link>
        </div>
      )}

      {!loading && games.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          {games.map((game) => (
            <GameCard
              key={game.id}
              id={game.id}
              title={game.title}
              description={game.description}
              likes={game.likes}
              compact
            />
          ))}
        </div>
      )}
    </div>
  );
}
