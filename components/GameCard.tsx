/**
 * Card component for displaying a game in the feed.
 */
interface GameCardProps {
  title: string;
  description: string;
  likes: number;
  /** Optional accent color for the card header gradient */
  accent?: "violet" | "cyan" | "amber";
}

const accentStyles = {
  violet: "from-violet-500/30 to-violet-900/20",
  cyan: "from-cyan-500/30 to-cyan-900/20",
  amber: "from-amber-500/30 to-amber-900/20",
};

const accents = ["violet", "cyan", "amber"] as const;

/** Pick a stable accent based on title for visual variety. */
function accentForTitle(title: string): "violet" | "cyan" | "amber" {
  const index = title.length % accents.length;
  return accents[index];
}

export default function GameCard({
  title,
  description,
  likes,
  accent,
}: GameCardProps) {
  const color = accent ?? accentForTitle(title);

  return (
    <article
      className="group overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/50 transition-all hover:border-violet-500/30 hover:shadow-lg hover:shadow-violet-500/5"
    >
      <div
        className={`h-32 bg-gradient-to-br ${accentStyles[color]} flex items-center justify-center`}
      >
        <span className="text-4xl opacity-60" aria-hidden="true">🕹️</span>
      </div>

      <div className="p-5">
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
        <p className="mt-2 text-sm leading-relaxed text-zinc-400">
          {description}
        </p>

        <button
          type="button"
          className="mt-4 w-full rounded-xl bg-violet-500/10 px-4 py-2.5 text-sm font-medium text-violet-300 transition-colors hover:bg-violet-500/20"
          disabled
        >
          Play — coming soon
        </button>
      </div>
    </article>
  );
}
