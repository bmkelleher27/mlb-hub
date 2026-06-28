import Link from "next/link";
import type { RecapGame, RecapOddity } from "@/app/api/recap/route";

export function OddityCard({ oddity, game }: { oddity: RecapOddity; game?: RecapGame }) {
  const border = game ? `linear-gradient(180deg, ${game.away.color}, ${game.home.color})` : undefined;

  return (
    <Link
      href={`/games/${oddity.gamePk}`}
      className="flex rounded-xl border border-surface-border bg-surface overflow-hidden hover:border-white/20"
    >
      <div className="w-1 shrink-0" style={{ background: border ?? "rgba(255,255,255,0.15)" }} />
      <div className="p-3 flex flex-col gap-1">
        <p className="text-sm font-semibold">{oddity.headline}</p>
        <p className="text-xs text-white/55">{oddity.detail}</p>
        {game && (
          <p className="text-[11px] text-white/35 mt-1">
            {game.away.abbr} {game.away.score} @ {game.home.abbr} {game.home.score}
          </p>
        )}
      </div>
    </Link>
  );
}
