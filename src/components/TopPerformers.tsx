import type { GameDetail, TopPerformerSummary } from "@/lib/view-models";

export function TopPerformers({ performers, detail }: { performers: TopPerformerSummary[]; detail: GameDetail }) {
  if (performers.length === 0) {
    return <p className="text-sm text-white/40">No standout performances yet.</p>;
  }

  const teamFor = (teamId: number) => (teamId === detail.away.id ? detail.away : detail.home);

  return (
    <div className="flex flex-col gap-2">
      {performers.map((p, i) => {
        const team = teamFor(p.teamId);
        return (
          <div key={i} className="flex items-center justify-between rounded-lg border border-surface-border bg-surface px-3 py-2 text-sm">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: team.colors.primary }} />
              <span className="font-medium">{p.name}</span>
            </div>
            <span className="text-white/60 tabular-nums">{p.summary}</span>
          </div>
        );
      })}
    </div>
  );
}
