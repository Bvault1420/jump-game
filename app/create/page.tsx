/**
 * Create page — placeholder for the game creation flow.
 * Day 1: no form or AI integration yet.
 */
export default function CreatePage() {
  return (
    <div>
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Create a Game
        </h1>
        <p className="mt-2 text-zinc-400">
          Build your own mini-game and share it with the community.
        </p>
      </header>

      <div className="rounded-2xl border border-dashed border-white/15 bg-zinc-900/30 p-10 text-center">
        <span className="text-5xl" aria-hidden="true">✨</span>
        <p className="mt-4 text-lg text-zinc-300">
          Hier kannst du später Spiele erstellen.
        </p>
        <p className="mt-2 text-sm text-zinc-500">
          AI-powered game builder coming in a future update.
        </p>

        {/* Disabled placeholder button */}
        <button
          type="button"
          disabled
          className="mt-6 rounded-xl bg-violet-500 px-6 py-3 text-sm font-semibold text-white opacity-50 cursor-not-allowed"
        >
          Start Creating — coming soon
        </button>
      </div>
    </div>
  );
}
