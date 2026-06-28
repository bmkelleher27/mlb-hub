import Link from "next/link";
import { BaseDiamond } from "@/components/BaseDiamond";
import type { GameSummary, TeamSideSummary } from "@/lib/view-models";

function TeamRow({ side, isFinal }: { side: TeamSideSummary; isFinal: boolean }) {
  const muted = isFinal && side.isWinner === false;
  return (
    <div className={`flex items-center justify-between gap-3 ${muted ? "opacity-50" : ""}`}>
      <div className="flex items-center gap-2 min-w-0">
        <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: side.colors.primary }} />
        <span className="font-bold tracking-wide text-sm">{side.abbr}</span>
        <span className="truncate text-xs text-white/50 hidden sm:inline">{side.name}</span>
      </div>
      <span className={`text-xl font-bold tabular-nums ${side.isWinner ? "text-white" : "text-white/80"}`}>{side.score}</span>
    </div>
  );
}

function StatusBadge({ game }: { game: GameSummary }) {
  if (game.status === "Live") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-400">
        <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse" />
        {game.inningLabel ?? "Live"}
      </span>
    );
  }
  if (game.status === "Final") {
    return <span className="text-xs font-semibold text-white/50">{game.inningLabel ?? "Final"}</span>;
  }
  return <span className="text-xs font-semibold text-white/50">{game.startTimeLabel}</span>;
}

function CountAndOuts({ game }: { game: GameSummary }) {
  return (
    <div className="flex items-center gap-3 text-xs text-white/60">
      <span className="tabular-nums">
        {game.balls ?? 0}-{game.strikes ?? 0}
      </span>
      <div className="flex items-center gap-1">
        {[0, 1, 2].map((i) => (
          <span key={i} className={`h-1.5 w-1.5 rounded-full ${(game.outs ?? 0) > i ? "bg-amber-400" : "bg-white/15"}`} />
        ))}
      </div>
    </div>
  );
}

export function GameCard({ game }: { game: GameSummary }) {
  const isFinal = game.status === "Final";
  const gradient = `linear-gradient(135deg, color-mix(in srgb, ${game.away.colors.primary} 16%, var(--surface)) 0%, var(--surface) 55%, color-mix(in srgb, ${game.home.colors.primary} 16%, var(--surface)) 100%)`;
  const topBar = `linear-gradient(90deg, ${game.away.colors.primary} 0%, ${game.away.colors.primary} 50%, ${game.home.colors.primary} 50%, ${game.home.colors.primary} 100%)`;

  return (
    <Link
      href={`/games/${game.gamePk}`}
      className="block rounded-2xl border border-surface-border overflow-hidden transition-transform hover:scale-[1.02] hover:border-white/20"
      style={{ background: gradient }}
    >
      <div className="h-1" style={{ background: topBar }} />
      <div className="p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <StatusBadge game={game} />
          {game.status === "Live" && <CountAndOuts game={game} />}
        </div>

        <div className="flex items-center justify-between gap-4">
          <div className="flex flex-col gap-2 flex-1 min-w-0">
            <TeamRow side={game.away} isFinal={isFinal} />
            <TeamRow side={game.home} isFinal={isFinal} />
          </div>
          {game.status === "Live" && game.bases && (
            <div className="shrink-0">
              <BaseDiamond bases={game.bases} />
            </div>
          )}
        </div>

        {game.status === "Live" && (game.currentBatter || game.currentPitcher) && (
          <div className="text-[11px] text-white/50 flex flex-col gap-0.5">
            {game.currentPitcher && <span>P: {game.currentPitcher}</span>}
            {game.currentBatter && <span>AB: {game.currentBatter}</span>}
          </div>
        )}

        {game.status === "Preview" && (game.away.probablePitcher || game.home.probablePitcher) && (
          <div className="text-[11px] text-white/50 flex flex-col gap-0.5">
            {game.away.probablePitcher && <span>{game.away.abbr}: {game.away.probablePitcher}</span>}
            {game.home.probablePitcher && <span>{game.home.abbr}: {game.home.probablePitcher}</span>}
          </div>
        )}

        {game.mismatchTeaser && (
          <div className="mt-1 inline-flex items-center gap-1.5 self-start rounded-full bg-violet-500/15 border border-violet-400/30 px-2.5 py-1 text-[11px] font-medium text-violet-200">
            <span>⚡</span>
            <span className="truncate max-w-[220px]">{game.mismatchTeaser}</span>
          </div>
        )}
      </div>
    </Link>
  );
}
