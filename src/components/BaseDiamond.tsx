import type { BaseState } from "@/lib/view-models";

function Base({ occupied, className }: { occupied: boolean; className: string }) {
  return (
    <div
      className={`absolute h-2.5 w-2.5 rotate-45 border ${className} ${
        occupied ? "bg-amber-400 border-amber-300" : "bg-white/10 border-white/25"
      }`}
    />
  );
}

export function BaseDiamond({ bases }: { bases: BaseState }) {
  return (
    <div className="relative h-7 w-7" aria-label="baserunners">
      <Base occupied={bases.second} className="top-0 left-1/2 -translate-x-1/2" />
      <Base occupied={bases.third} className="top-1/2 left-0 -translate-y-1/2" />
      <Base occupied={bases.first} className="top-1/2 right-0 -translate-y-1/2" />
    </div>
  );
}
