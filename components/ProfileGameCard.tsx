import Link from "next/link";
import type { ProfileGame } from "@/lib/types";

interface ProfileGameCardProps {
  game: ProfileGame;
}

/**
 * Profile game row with likes, comments, and action buttons.
 */
export default function ProfileGameCard({ game }: ProfileGameCardProps) {
  return (
    <article
      className="rounded-2xl border border-white/10 bg-zinc-900/50 p-5 transition-all duration-300 hover:border-violet-500/30 hover:shadow-lg hover:shadow-violet-500/5"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h3 className="text-lg font-semibold text-white truncate">
            {game.title}
          </h3>
          <p className="mt-1 text-sm text-zinc-400 line-clamp-2">
            {game.description}
          </p>
          <div className="mt-3 flex flex-wrap gap-3 text-xs text-zinc-500">
            <span className="rounded-full bg-zinc-800 px-2.5 py-1">
              ❤️ {game.likes} likes
            </span>
            <span className="rounded-full bg-zinc-800 px-2.5 py-1">
              💬 {game.comment_count} comments
            </span>
            <time>{new Date(game.created_at).toLocaleDateString()}</time>
          </div>
        </div>

        <div className="flex shrink-0 gap-2">
          <Link
            href={`/game/${game.id}/play`}
            className="rounded-xl bg-violet-500 px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-violet-400 hover:scale-105"
          >
            Play
          </Link>
          <Link
            href={`/game/${game.id}`}
            className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-zinc-300 transition-all hover:bg-white/10"
          >
            View
          </Link>
        </div>
      </div>
    </article>
  );
}
