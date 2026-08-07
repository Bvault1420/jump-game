"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProfileGameCard from "@/components/ProfileGameCard";
import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import type { ProfileGame } from "@/lib/types";
import type { User } from "@supabase/supabase-js";

interface ProfileStats {
  game_count: number;
  total_likes: number;
  total_comments: number;
}

interface ProfileResponse {
  games: ProfileGame[];
  stats: ProfileStats;
  user: { email?: string; display_name: string };
}

/**
 * Profile — stats, total likes/comments, and list of own games.
 */
export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [games, setGames] = useState<ProfileGame[]>([]);
  const [stats, setStats] = useState<ProfileStats | null>(null);
  const [displayName, setDisplayName] = useState("Player");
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
        const data: ProfileResponse = await res.json().catch(() => ({}));

        if (!res.ok) {
          throw new Error(
            (data as { error?: string }).error ?? "Failed to load profile"
          );
        }

        setGames(data.games ?? []);
        setStats(data.stats ?? null);
        setDisplayName(data.user?.display_name ?? "Player");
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
      <div className="mx-auto max-w-md text-center animate-fade-in-up">
        <h1 className="text-2xl font-bold text-white">Your Profile</h1>
        <p className="mt-2 text-zinc-400">Log in to see your stats and games.</p>
        <Link
          href="/login"
          className="mt-6 inline-block rounded-xl bg-violet-500 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-violet-400 hover:scale-105"
        >
          Login
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl animate-fade-in-up">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Your Profile
        </h1>
        <p className="mt-2 text-zinc-400">
          Track your creations and community engagement.
        </p>
      </header>

      <div className="mb-8 rounded-2xl border border-white/10 bg-gradient-to-br from-violet-600/20 via-zinc-900/80 to-zinc-900/80 p-6">
        <div className="flex items-center gap-4">
          <div
            className="flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-500/30 text-2xl ring-2 ring-violet-500/30"
            aria-hidden="true"
          >
            👤
          </div>
          <div>
            <p className="text-xl font-bold text-white">{displayName}</p>
            <p className="text-sm text-zinc-400">{user?.email}</p>
          </div>
        </div>

        {stats && (
          <div className="mt-6 grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-black/30 px-4 py-3 text-center">
              <p className="text-2xl font-bold text-white">{stats.game_count}</p>
              <p className="text-xs text-zinc-500">Games</p>
            </div>
            <div className="rounded-xl bg-black/30 px-4 py-3 text-center">
              <p className="text-2xl font-bold text-rose-300">{stats.total_likes}</p>
              <p className="text-xs text-zinc-500">Total likes</p>
            </div>
            <div className="rounded-xl bg-black/30 px-4 py-3 text-center">
              <p className="text-2xl font-bold text-cyan-300">
                {stats.total_comments}
              </p>
              <p className="text-xs text-zinc-500">Comments</p>
            </div>
          </div>
        )}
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
          <Link
            href="/create"
            className="mt-6 inline-block rounded-xl bg-violet-500 px-6 py-3 text-sm font-semibold text-white hover:bg-violet-400"
          >
            Create a game
          </Link>
        </div>
      )}

      {!loading && games.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-400">
            Your games
          </h2>
          {games.map((game) => (
            <ProfileGameCard key={game.id} game={game} />
          ))}
        </div>
      )}
    </div>
  );
}
