import type { GameDetail, GameSummary } from "@/lib/mlb/types";
import { Diamond } from "./Diamond";
import { pitchCallTone, pitchTypeAbbreviation } from "@/lib/format";

const TONE_CLASS: Record<string, string> = {
  ball: "bg-accent-ball/15 text-accent-ball border-accent-ball/40",
  strike: "bg-accent-strike/15 text-accent-strike border-accent-strike/40",
  contact: "bg-accent-contact/15 text-accent-contact border-accent-contact/40",
  neutral: "bg-surface-raised text-muted border-border",
};

function LiveDetail({ detail }: { detail: GameDetail | undefined }) {
  if (!detail) {
    return <p className="px-1 py-2 text-xs text-muted">Loading live detail…</p>;
  }

  return (
    <div className="space-y-3 pt-1">
      <div className="flex items-center justify-between">
        <Diamond bases={detail.bases} outs={detail.count.outs} size="lg" />
        <div className="text-right text-xs text-muted">
          <p className="font-mono text-sm text-foreground">
            {detail.count.balls}-{detail.count.strikes}
          </p>
          <p>count</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="rounded-lg border border-border bg-surface-raised px-2.5 py-2">
          <p className="text-muted">Pitching</p>
          <p className="truncate font-medium">{detail.currentPitcher?.name ?? "—"}</p>
        </div>
        <div className="rounded-lg border border-border bg-surface-raised px-2.5 py-2">
          <p className="text-muted">At bat</p>
          <p className="truncate font-medium">{detail.currentBatter?.name ?? "—"}</p>
        </div>
      </div>

      {detail.recentPitches.length > 0 && (
        <div>
          <p className="mb-1.5 text-xs text-muted">Recent pitches</p>
          <div className="flex flex-wrap gap-1.5">
            {detail.recentPitches.map((pitch, i) => (
              <span
                key={i}
                className={`rounded-md border px-1.5 py-0.5 text-[11px] font-mono ${
                  TONE_CLASS[pitchCallTone(pitch.call)]
                }`}
                title={`${pitch.type ?? "Pitch"} — ${pitch.call ?? ""}`}
              >
                {pitchTypeAbbreviation(pitch.type)} {pitch.speed ?? "—"}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function FinalLineScore({ game }: { game: GameSummary }) {
  const ls = game.lineScore;
  if (!ls) return null;

  return (
    <div className="overflow-x-auto pt-1">
      <table className="w-full min-w-max font-mono text-xs">
        <thead>
          <tr className="text-muted">
            <th className="px-1.5 py-1 text-left font-normal"> </th>
            {ls.innings.map((inn) => (
              <th key={inn.num} className="px-1.5 py-1 text-center font-normal">
                {inn.num}
              </th>
            ))}
            <th className="px-1.5 py-1 text-center font-semibold text-foreground">R</th>
            <th className="px-1.5 py-1 text-center font-semibold text-foreground">H</th>
            <th className="px-1.5 py-1 text-center font-semibold text-foreground">E</th>
          </tr>
        </thead>
        <tbody>
          {(["away", "home"] as const).map((side) => (
            <tr key={side} className="border-t border-border">
              <td className="px-1.5 py-1 font-semibold">{game[side].abbreviation}</td>
              {ls.innings.map((inn) => (
                <td key={inn.num} className="px-1.5 py-1 text-center text-muted">
                  {inn[side] ?? "-"}
                </td>
              ))}
              <td className="px-1.5 py-1 text-center font-semibold">{ls.totals[side].runs ?? "-"}</td>
              <td className="px-1.5 py-1 text-center">{ls.totals[side].hits ?? "-"}</td>
              <td className="px-1.5 py-1 text-center">{ls.totals[side].errors ?? "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function GameDetailPanel({ game, detail }: { game: GameSummary; detail: GameDetail | undefined }) {
  return (
    <div
      className="border-t border-border px-4 py-3"
      onClick={(e) => e.stopPropagation()}
    >
      {game.status.abstract === "Live" && <LiveDetail detail={detail} />}
      {game.status.abstract === "Final" && <FinalLineScore game={game} />}
    </div>
  );
}
