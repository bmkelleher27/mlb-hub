import type { RecentPlay } from "@/lib/view-models";

export function RecentPlays({ plays }: { plays: RecentPlay[] }) {
  if (plays.length === 0) {
    return <p className="text-sm text-white/40">No plays yet.</p>;
  }

  return (
    <div className="flex flex-col gap-2">
      {plays.map((play, i) => (
        <div key={i} className={`rounded-lg px-3 py-2 text-sm ${play.isScoring ? "bg-amber-500/10 border border-amber-400/20" : "bg-surface border border-surface-border"}`}>
          <div className="flex items-center gap-2 text-[11px] text-white/40 mb-0.5">
            <span>{play.inningLabel}</span>
            {play.isScoring && <span className="text-amber-400 font-semibold">SCORING</span>}
          </div>
          <p className="text-white/85">{play.description}</p>
        </div>
      ))}
    </div>
  );
}
