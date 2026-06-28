"use client";

import Link from "next/link";
import { usePolling } from "@/lib/use-polling";
import type { WireItem } from "@/app/api/wire/route";

interface WireResponse {
  items: WireItem[];
}

function WireChip({ item }: { item: WireItem }) {
  return (
    <Link
      href={`/games/${item.gamePk}`}
      className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs whitespace-nowrap hover:bg-white/10"
    >
      <span className="font-bold" style={{ color: item.away.color }}>
        {item.away.abbr} {item.awayScore}
      </span>
      <span className="text-white/30">@</span>
      <span className="font-bold" style={{ color: item.home.color }}>
        {item.home.abbr} {item.homeScore}
      </span>
      <span className="text-white/40">{item.inningLabel}</span>
      {item.isScoring && <span className="text-amber-400">●</span>}
      <span className="text-white/70 max-w-[320px] truncate">{item.description}</span>
    </Link>
  );
}

export function LiveWire({ date }: { date: string }) {
  const { data } = usePolling<WireResponse>(`/api/wire?date=${date}`, 10_000);
  const items = data?.items ?? [];

  if (items.length === 0) return null;

  const doubled = [...items, ...items];

  return (
    <div className="border-b border-surface-border bg-surface overflow-hidden">
      <div className="flex items-center">
        <span className="z-10 bg-red-600 px-3 py-2 text-xs font-bold tracking-wide shrink-0">LIVE WIRE</span>
        <div className="flex-1 overflow-hidden py-2">
          <div className="flex w-max gap-3 animate-wire-scroll px-3">
            {doubled.map((item, i) => (
              <WireChip key={`${item.gamePk}-${item.timestamp}-${i}`} item={item} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
