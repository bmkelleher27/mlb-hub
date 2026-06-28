"use client";

import { GameCard } from "@/components/GameCard";
import { usePolling } from "@/lib/use-polling";
import type { GameSummary } from "@/lib/view-models";

interface ScoreboardResponse {
  date: string;
  games: GameSummary[];
}

function Section({ title, games }: { title: string; games: GameSummary[] }) {
  if (games.length === 0) return null;
  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-white/40">{title}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {games.map((game) => (
          <GameCard key={game.gamePk} game={game} />
        ))}
      </div>
    </div>
  );
}

export function ScoreboardGrid({ date }: { date: string }) {
  const { data, error } = usePolling<ScoreboardResponse>(`/api/scoreboard?date=${date}`, 15_000);

  if (error && !data) {
    return <p className="text-white/50 text-sm">Couldn&apos;t load today&apos;s games. Retrying…</p>;
  }
  if (!data) {
    return <p className="text-white/50 text-sm">Loading games…</p>;
  }
  if (data.games.length === 0) {
    return <p className="text-white/50 text-sm">No games scheduled for this date.</p>;
  }

  const byStart = (a: GameSummary, b: GameSummary) => new Date(a.gameDate).getTime() - new Date(b.gameDate).getTime();
  const live = data.games.filter((g) => g.status === "Live").sort(byStart);
  const upcoming = data.games.filter((g) => g.status === "Preview").sort(byStart);
  const final = data.games.filter((g) => g.status === "Final").sort(byStart);

  return (
    <div className="flex flex-col gap-8">
      <Section title="Live" games={live} />
      <Section title="Upcoming" games={upcoming} />
      <Section title="Final" games={final} />
    </div>
  );
}
