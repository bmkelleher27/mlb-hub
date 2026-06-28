import type { Mismatch } from "@/lib/analytics/mismatches";

export function MismatchList({ mismatches }: { mismatches: Mismatch[] }) {
  if (mismatches.length === 0) {
    return <p className="text-sm text-white/40">No notable mismatches surfaced for this matchup yet.</p>;
  }

  return (
    <div className="flex flex-col gap-2">
      {mismatches.map((m, i) => (
        <div key={`${m.batterId}-${m.pitcherId}-${m.kind}-${i}`} className="rounded-xl border border-surface-border bg-surface p-3">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <span className={`rounded-full px-2 py-0.5 text-[10px] uppercase tracking-wide ${m.kind === "platoon" ? "bg-sky-500/15 text-sky-300" : "bg-violet-500/15 text-violet-300"}`}>
              {m.kind === "platoon" ? "Platoon edge" : "Head-to-head"}
            </span>
            <span>{m.headline}</span>
          </div>
          <p className="mt-1.5 text-xs text-white/60">{m.detail}</p>
        </div>
      ))}
    </div>
  );
}
