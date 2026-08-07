import Link from "next/link";

/**
 * Card component for displaying a game in the feed or profile.
 */
interface GameCardProps {
  id: string;
  title: string;
  description: string;
  likes: number;
  /** Optional accent color for the card header gradient */
  accent?: "violet" | "cyan" | "amber";
  /** Compact layout for profile lists */
  compact?: boolean;
}

const accentStyles = {
  violet: "from-violet-500/30 to-violet-900/20",
  cyan: "from-cyan-500/30 to-cyan-900/20",
  amber: "from-amber-500/30 to-amber-900/20",
};

const accents = ["violet", "cyan", "amber"] as const;

function accentForTitle(title: string): "violet" | "cyan" | "amber" {
  const index = title.length % accents.length;
  return accents[index];
}

export default function GameCard({
  id,
  title,
  description,
  likes,
  accent,
  compact = false,
}: GameCardProps) {
  const color = accent ?? accentForTitle(title);

  return (
    <article
      className="group overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/50 transition-all hover:border-violet-500/30 hover:shadow-lg hover:shadow-violet-500/5"
    >
      {!compact && (
        <div
          className={`h-32 bg-gradient-to-br ${accentStyles[color]} flex items-center justify-center`}
        >
          <span className="text-4xl opacity-60" aria-hidden="true">🕹️</span>
        </div>
      )}

      <div className={compact ? "p-4" : "p-5"}>
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-lg font-semibold text-white group-hover:text-violet-300 transition-colors">
            {title}
          </h2>
          <span
            className="shrink-0 rounded-full bg-zinc-800 px-2.5 py-0.5 text-xs font-medium text-zinc-300"
            title="Likes"
          >
            ❤️ {likes}
          </span>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-zinc-400 line-clamp-2">
          {description}
        </p>

        <div className="mt-4 flex gap-2">
          <Link
            href={`/game/${id}/play`}
            className="flex-1 rounded-xl bg-violet-500 px-3 py-2.5 text-center text-sm font-medium text-white transition-colors hover:bg-violet-400"
          >
            Play
          </Link>
          <Link
            href={`/game/${id}`}
            className="flex-1 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-center text-sm font-medium text-zinc-300 transition-colors hover:bg-white/10"
          >
            View
          </Link>
        </div>
      </div>
    </article>
  );
}
