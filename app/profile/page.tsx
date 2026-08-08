/**
 * Profile page — placeholder for the user's account and created games.
 * Day 1: static placeholder only.
 */
export default function ProfilePage() {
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

      {/* Profile card placeholder */}
      <div className="mb-8 flex items-center gap-4 rounded-2xl border border-white/10 bg-zinc-900/50 p-6">
        <div
          className="flex h-16 w-16 items-center justify-center rounded-full bg-violet-500/20 text-2xl"
          aria-hidden="true"
        >
          👤
        </div>
        <div>
          <p className="text-lg font-semibold text-white">Player</p>
          <p className="text-sm text-zinc-400">0 games created</p>
        </div>
      </div>

      <div className="rounded-2xl border border-dashed border-white/15 bg-zinc-900/30 p-10 text-center">
        <span className="text-5xl" aria-hidden="true">🎯</span>
        <p className="mt-4 text-lg text-zinc-300">
          Hier werden später deine Spiele angezeigt.
        </p>
        <p className="mt-2 text-sm text-zinc-500">
          Your published mini-games will appear here.
        </p>
      </div>
    </div>
  );
}
