"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabaseClient";
import type { GameType } from "@/lib/gameGenerator";

const GAME_TYPES: { value: GameType; label: string; hint: string }[] = [
  { value: "runner", label: "Runner", hint: "Auto-run, jump over obstacles" },
  { value: "clicker", label: "Clicker", hint: "Tap targets to score" },
  { value: "platformer", label: "Platformer", hint: "Jump across platforms" },
];

interface AIStatus {
  configured: boolean;
  activeProvider: string | null;
  imageProvider: string | null;
  providers: { openai: boolean; groq: boolean; gemini: boolean };
}

/**
 * AI Game Creator — real AI when keys are set, template fallback otherwise.
 */
export default function CreatePage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [gameType, setGameType] = useState<GameType>("runner");
  const [loading, setLoading] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aiStatus, setAiStatus] = useState<AIStatus | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [imageMessage, setImageMessage] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/ai/status")
      .then((r) => r.json())
      .then(setAiStatus)
      .catch(() => null);
  }, []);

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

  async function handlePreviewImage() {
    setImageLoading(true);
    setImageMessage(null);
    setPreviewImage(null);

    try {
      const res = await fetch("/api/ai/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, gameType }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error ?? "Image generation failed");
      }

      setImageMessage(data.message);
      if (data.url) setPreviewImage(data.url);
    } catch (err) {
      setImageMessage(
        err instanceof Error ? err.message : "Image preview failed"
      );
    } finally {
      setImageLoading(false);
    }
  }

  const selectedHint = GAME_TYPES.find((t) => t.value === gameType)?.hint;
  const aiActive = aiStatus?.configured;
  const loadingLabel = aiActive
    ? "AI is generating your game…"
    : "Generating template game…";

  return (
    <div className="mx-auto max-w-2xl animate-fade-in-up">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-white">
          AI Game Creator
        </h1>
        <p className="mt-2 text-zinc-400">
          Describe your game — OpenAI, Groq, or Gemini generates playable code.
        </p>

        {aiStatus && (
          <div className="mt-4 flex flex-wrap gap-2">
            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                aiActive
                  ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/30"
                  : "bg-zinc-800 text-zinc-400"
              }`}
            >
              {aiActive
                ? `AI: ${aiStatus.activeProvider}`
                : "AI: template mode"}
            </span>
            {aiStatus.imageProvider && (
              <span className="rounded-full bg-cyan-500/20 px-3 py-1 text-xs font-medium text-cyan-300">
                Images: {aiStatus.imageProvider}
              </span>
            )}
          </div>
        )}
      </header>

      {!isSupabaseConfigured() && (
        <div className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          Configure Supabase in{" "}
          <code className="text-amber-100">.env.local</code> before creating
          games.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        <form
          onSubmit={handleGenerate}
          className="space-y-4 rounded-2xl border border-white/10 bg-zinc-900/50 p-6 shadow-lg shadow-violet-500/5 lg:col-span-3"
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
              className="w-full rounded-xl border border-white/10 bg-zinc-950 px-4 py-3 text-white placeholder:text-zinc-600 transition-colors focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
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
              className="w-full resize-none rounded-xl border border-white/10 bg-zinc-950 px-4 py-3 text-white placeholder:text-zinc-600 transition-colors focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
            />
            <p className="mt-1.5 text-xs text-zinc-500">
              Sent to the AI as the game design prompt.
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
              className="w-full rounded-xl border border-white/10 bg-zinc-950 px-4 py-3 text-white transition-colors focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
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
            className="w-full rounded-xl bg-violet-500 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-violet-400 hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? loadingLabel : "Generate Game"}
          </button>

          <button
            type="button"
            onClick={handlePreviewImage}
            disabled={
              imageLoading || !title.trim() || !description.trim()
            }
            className="w-full rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-6 py-3 text-sm font-semibold text-cyan-200 transition-all hover:bg-cyan-500/20 disabled:opacity-50"
          >
            {imageLoading ? "Generating asset…" : "Preview AI Thumbnail"}
          </button>

          {imageMessage && (
            <p className="text-xs text-zinc-500">{imageMessage}</p>
          )}
          {previewImage && (
            <Image
              src={previewImage}
              alt="AI game thumbnail preview"
              width={512}
              height={512}
              unoptimized
              className="rounded-xl border border-white/10 w-full h-auto"
            />
          )}
        </form>

        <div className="space-y-4 lg:col-span-2">
          <div className="rounded-2xl border border-white/10 bg-zinc-900/30 p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-violet-400">
              AI providers
            </h2>
            <ul className="mt-4 space-y-2 text-sm text-zinc-400">
              <li className="flex items-center gap-2">
                <span
                  className={
                    aiStatus?.providers?.openai
                      ? "text-emerald-400"
                      : "text-zinc-600"
                  }
                >
                  {aiStatus?.providers?.openai ? "●" : "○"}
                </span>
                OpenAI (chat + DALL-E)
              </li>
              <li className="flex items-center gap-2">
                <span
                  className={
                    aiStatus?.providers?.groq
                      ? "text-emerald-400"
                      : "text-zinc-600"
                  }
                >
                  {aiStatus?.providers?.groq ? "●" : "○"}
                </span>
                Groq (fast chat)
              </li>
              <li className="flex items-center gap-2">
                <span
                  className={
                    aiStatus?.providers?.gemini
                      ? "text-emerald-400"
                      : "text-zinc-600"
                  }
                >
                  {aiStatus?.providers?.gemini ? "●" : "○"}
                </span>
                Gemini (chat + Imagen)
              </li>
            </ul>
            <p className="mt-4 text-xs text-zinc-500">
              Add keys to <code className="text-zinc-400">.env.local</code> —
              see <code className="text-zinc-400">.env.example</code>
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-zinc-900/30 p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-violet-400">
              How it works
            </h2>
            <ol className="mt-4 space-y-3 text-sm text-zinc-400">
              <li>1. Describe your mini-game idea.</li>
              <li>2. AI writes canvas JavaScript (or template fallback).</li>
              <li>3. Game is saved and playable instantly.</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
