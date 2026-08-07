/**
 * Card component for displaying a game in the feed.
 * Day 1: static placeholder — no real game data yet.
 */
interface GameCardProps {
  title: string;
  description: string;
  /** Optional accent color for the card header gradient */
  accent?: "violet" | "cyan" | "amber";
}

const accentStyles = {
  violet: "from-violet-500/30 to-violet-900/20",
  cyan: "from-cyan-500/30 to-cyan-900/20",
  amber: "from-amber-500/30 to-amber-900/20",
};

export default function GameCard({
  title,
  description,
  accent = "violet",
}: GameCardProps) {
  return (
    <article
      className="group overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/50 transition-all hover:border-violet-500/30 hover:shadow-lg hover:shadow-violet-500/5"
    >
      {/* Placeholder thumbnail area */}
      <div
        className={`h-32 bg-gradient-to-br ${accentStyles[accent]} flex items-center justify-center`}
      >
        <span className="text-4xl opacity-60" aria-hidden="true">🕹️</span>
      </div>

      <div className="p-5">
        <h2 className="text-lg font-semibold text-white group-hover:text-violet-300 transition-colors">
          {title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-zinc-400">
          {description}
        </p>

        {/* Placeholder action button — no functionality on Day 1 */}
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
