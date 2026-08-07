import GameCard from "@/components/GameCard";

/**
 * Dummy game data for Day 1 — will be replaced with real data later.
 */
const dummyGames = [
  {
    title: "Neon Runner",
    description:
      "Sprint through a glowing cityscape, dodge obstacles, and collect power-ups in this fast-paced endless runner.",
    accent: "violet" as const,
  },
  {
    title: "Pixel Jump",
    description:
      "A retro platformer where you bounce between floating islands. One tap to jump — timing is everything.",
    accent: "cyan" as const,
  },
  {
    title: "Bubble Blast",
    description:
      "Match colorful bubbles before they reach the top. Simple rules, addictive combos, and satisfying pops.",
    accent: "amber" as const,
  },
];

/**
 * Feed page — lists all available mini-games.
 * Day 1: static dummy list with no backend.
 */
export default function FeedPage() {
  return (
    <div>
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Game Feed
        </h1>
        <p className="mt-2 text-zinc-400">
          Scroll through mini-games — swipe, play, repeat.
        </p>
      </header>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {dummyGames.map((game) => (
          <GameCard
            key={game.title}
            title={game.title}
            description={game.description}
            accent={game.accent}
          />
        ))}
      </div>
    </div>
  );
}
