"use client";

import Link from "next/link";
import LikeButton from "@/components/LikeButton";
import type { GameFeedItem } from "@/lib/types";
import { cn } from "@/lib/utils";

interface FeedCardProps {
  game: GameFeedItem;
  index: number;
}

/**
 * TikTok-style large feed card with play, like, and creator info.
 */
export default function FeedCard({ game, index }: FeedCardProps) {
  const accents = [
    "from-violet-600/40 via-fuchsia-600/20 to-zinc-900",
    "from-cyan-600/40 via-blue-600/20 to-zinc-900",
    "from-amber-500/40 via-orange-600/20 to-zinc-900",
  ];
  const gradient = accents[index % accents.length];

  return (
    <article
      className={cn(
        "group relative overflow-hidden rounded-3xl border border-white/10 bg-zinc-900/60",
        "transition-all duration-500 hover:border-violet-500/40 hover:shadow-2xl hover:shadow-violet-500/10",
        "hover:-translate-y-1"
      )}
    >
      {/* Hero area */}
      <div
        className={cn(
          "relative flex min-h-[220px] flex-col justify-between p-6 bg-gradient-to-br sm:min-h-[280px] sm:p-8",
          gradient
        )}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-white/60">
              @{game.creator_name}
            </p>
            <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
              {game.title}
            </h2>
          </div>
          <div className="flex flex-col items-end gap-2">
            <LikeButton
              gameId={game.id}
              initialLikes={game.likes}
              initialLiked={game.liked}
              variant="pill"
            />
            <span className="rounded-full bg-black/30 px-3 py-1 text-xs text-zinc-300">
              💬 {game.comment_count}
            </span>
          </div>
        </div>

        <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
          {game.description}
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href={`/game/${game.id}/play`}
            className="animate-pulse-glow rounded-full bg-violet-500 px-8 py-3 text-sm font-bold text-white transition-transform hover:scale-105 hover:bg-violet-400"
          >
            ▶ Play
          </Link>
          <Link
            href={`/game/${game.id}`}
            className="rounded-full border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/20 hover:scale-105"
          >
            View
          </Link>
        </div>
      </div>

      {/* Footer stats */}
      <div className="flex items-center justify-between border-t border-white/5 px-6 py-3 text-xs text-zinc-500">
        <span>❤️ {game.likes} likes</span>
        <span>{game.comment_count} comments</span>
        <time>{new Date(game.created_at).toLocaleDateString()}</time>
      </div>
    </article>
  );
}
