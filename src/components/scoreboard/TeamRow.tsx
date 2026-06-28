import type { ProbablePitcher, TeamSummary } from "@/lib/mlb/types";

interface TeamRowProps {
  label: "AWAY" | "HOME";
  team: TeamSummary;
  batting: boolean;
  flashed: boolean;
  probablePitcher: ProbablePitcher | null;
  showProbable: boolean;
}

export function TeamRow({ label, team, batting, flashed, probablePitcher, showProbable }: TeamRowProps) {
  return (
    <div
      className={`flex items-center justify-between rounded-lg px-2 py-1.5 transition-colors ${
        batting ? "bg-surface-raised" : ""
      }`}
    >
      <div className="flex min-w-0 items-center gap-2">
        <span className="w-10 text-[10px] font-semibold tracking-wide text-muted">{label}</span>
        <span className="font-mono text-lg font-bold tracking-tight">{team.abbreviation}</span>
        {batting && (
          <span className="text-xs text-accent-base" aria-label="Currently batting">
            ▶
          </span>
        )}
      </div>
      {showProbable ? (
        <span className="max-w-[55%] truncate text-xs text-muted">
          {probablePitcher?.name ?? "TBD"}
        </span>
      ) : (
        <span
          className={`rounded px-1.5 font-mono text-xl font-bold tabular-nums ${
            flashed ? "score-flash" : ""
          }`}
        >
          {team.score ?? "-"}
        </span>
      )}
    </div>
  );
}
