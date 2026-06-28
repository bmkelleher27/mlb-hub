import type { GameSummary } from "@/lib/mlb/types";
import { formatGameTime } from "@/lib/date";
import { inningLabel } from "@/lib/format";

export function StatusBadge({ game }: { game: GameSummary }) {
  if (game.status.abstract === "Live") {
    const label = game.lineScore
      ? inningLabel(game.lineScore.currentInning, game.lineScore.inningHalf)
      : "Live";
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-live">
        <span className="live-dot h-1.5 w-1.5 rounded-full bg-accent-live" />
        {label}
      </span>
    );
  }

  if (game.status.abstract === "Final") {
    return <span className="text-xs font-semibold text-muted">Final</span>;
  }

  return <span className="text-xs font-medium text-muted">{formatGameTime(game.gameDate)}</span>;
}
