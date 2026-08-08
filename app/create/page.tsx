"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabaseClient";
import type { GameType } from "@/lib/gameGenerator";

const GAME_TYPES: { value: GameType; label: string; hint: string }[] = [
  {
    value: "runner",
    label: "Runner",
    hint: "Auto-run, jump over obstacles",
  },
  {
    value: "clicker",
    label: "Clicker",
    hint: "Tap targets to score",
  },
  {
    value: "platformer",
    label: "Platformer",
    hint: "Jump across platforms",
  },
];

/**
 * AI Game Creator (Day 3) — dummy code generation, ready for real AI later.
 */
export default function CreatePage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [gameType, setGameType] = useState<GameType>("runner");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/games/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, gameType }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error ?? "Failed to generate game");
      }

      router.push(`/game/${data.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setLoading(false);
    }
  }

  const selectedHint = GAME_TYPES.find((t) => t.value === gameType)?.hint;

  return (
    <div className="mx-auto max-w-2xl">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-white">
          AI Game Creator
        </h1>
        <p className="mt-2 text-zinc-400">
          Describe your game — we generate playable dummy code today. Real AI
          integration comes next.
        </p>
      </header>

      {!isSupabaseConfigured() && (
        <div className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          Configure Supabase in{" "}
          <code className="text-amber-100">.env.local</code> before creating
          games.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Form card */}
        <form
          onSubmit={handleGenerate}
          className="space-y-4 rounded-2xl border border-white/10 bg-zinc-900/50 p-6 lg:col-span-3"
        >
          <div>
            <label
              htmlFor="title"
              className="mb-1.5 block text-sm font-medium text-zinc-300"
            >
              Title
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Neon Runner"
              required
              className="w-full rounded-xl border border-white/10 bg-zinc-950 px-4 py-3 text-white placeholder:text-zinc-600 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
            />
          </div>

          <div>
            <label
              htmlFor="description"
              className="mb-1.5 block text-sm font-medium text-zinc-300"
            >
              Description
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="A glowing endless runner through a neon city at night…"
              required
              rows={4}
              className="w-full resize-none rounded-xl border border-white/10 bg-zinc-950 px-4 py-3 text-white placeholder:text-zinc-600 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
            />
            <p className="mt-1.5 text-xs text-zinc-500">
              Used as AI prompt later — stored in generated code comments today.
            </p>
          </div>

          <div>
            <label
              htmlFor="gameType"
              className="mb-1.5 block text-sm font-medium text-zinc-300"
            >
              Game type
            </label>
            <select
              id="gameType"
              value={gameType}
              onChange={(e) => setGameType(e.target.value as GameType)}
              className="w-full rounded-xl border border-white/10 bg-zinc-950 px-4 py-3 text-white focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
            >
              {GAME_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
            {selectedHint && (
              <p className="mt-1.5 text-xs text-zinc-500">{selectedHint}</p>
            )}
          </div>

          {error && (
            <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !isSupabaseConfigured()}
            className="w-full rounded-xl bg-violet-500 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Generating…" : "Generate Game"}
          </button>
        </form>

        {/* Info card */}
        <div className="rounded-2xl border border-white/10 bg-zinc-900/30 p-6 lg:col-span-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-violet-400">
            How it works
          </h2>
          <ol className="mt-4 space-y-3 text-sm text-zinc-400">
            <li className="flex gap-2">
              <span className="text-violet-400">1.</span>
              Pick a game type and describe your idea.
            </li>
            <li className="flex gap-2">
              <span className="text-violet-400">2.</span>
              Dummy code is generated (AI-ready placeholder).
            </li>
            <li className="flex gap-2">
              <span className="text-violet-400">3.</span>
              Game is saved to Supabase and playable instantly.
            </li>
          </ol>
          <div className="mt-6 rounded-xl bg-violet-500/10 px-3 py-2 text-xs text-violet-200">
            🔮 Future: swap <code>generateGameCode()</code> with your AI API.
          </div>
        </div>
      </div>
    </div>
  );
}
