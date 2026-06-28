"use client";

import Link from "next/link";
import { BaseDiamond } from "@/components/BaseDiamond";
import { Linescore } from "@/components/Linescore";
import { MismatchList } from "@/components/MismatchList";
import { RecentPlays } from "@/components/RecentPlays";
import { TopPerformers } from "@/components/TopPerformers";
import type { Mismatch } from "@/lib/analytics/mismatches";
import { usePolling } from "@/lib/use-polling";
import type { GameDetail, TeamSideSummary } from "@/lib/view-models";

interface GameDetailResponse extends GameDetail {
  mismatches: Mismatch[];
}

function TeamHeaderRow({ side, isFinal, isWinner }: { side: TeamSideSummary; isFinal: boolean; isWinner?: boolean }) {
  return (
    <div className={`flex items-center justify-between gap-3 ${isFinal && !isWinner ? "opacity-50" : ""}`}>
      <div className="flex items-center gap-2.5">
        <span className="h-3 w-3 rounded-full" style={{ backgroundColor: side.colors.primary }} />
        <span className="text-lg font-bold tracking-wide">{side.abbr}</span>
        <span className="text-sm text-white/50">{side.name}</span>
      </div>
      <span className="text-3xl font-bold tabular-nums">{side.score}</span>
    </div>
  );
}

export function GameDetailClient({ gamePk }: { gamePk: string }) {
  const { data, error } = usePolling<GameDetailResponse>(`/api/games/${gamePk}`, 12_000);

  if (error && !data) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-6">
        <p className="text-white/50 text-sm">Couldn&apos;t load this game. Retrying…</p>
      </main>
    );
  }
  if (!data) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-6">
        <p className="text-white/50 text-sm">Loading game…</p>
      </main>
    );
  }

  const isLive = data.status === "Live";
  const isFinal = data.status === "Final";
  const gradient = `linear-gradient(135deg, color-mix(in srgb, ${data.away.colors.primary} 14%, var(--surface)) 0%, var(--surface) 60%, color-mix(in srgb, ${data.home.colors.primary} 14%, var(--surface)) 100%)`;

  return (
    <main className="max-w-4xl mx-auto px-4 py-6 flex flex-col gap-6">
      <Link href="/" className="text-sm text-white/50 hover:text-white/80 w-fit">
        ← Scoreboard
      </Link>

      <div className="rounded-2xl border border-surface-border p-5 flex flex-col gap-4" style={{ background: gradient }}>
        <div className="flex items-center justify-between text-xs">
          {isLive ? (
            <span className="inline-flex items-center gap-1.5 font-semibold text-red-400">
              <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse" />
              {data.inningLabel ?? "Live"}
            </span>
          ) : (
            <span className="font-semibold text-white/50">{isFinal ? data.detailedState : data.startTimeLabel}</span>
          )}
          <span className="text-white/40">{data.venue}</span>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex flex-col gap-3 flex-1">
            <TeamHeaderRow side={data.away} isFinal={isFinal} isWinner={data.away.isWinner} />
            <TeamHeaderRow side={data.home} isFinal={isFinal} isWinner={data.home.isWinner} />
          </div>
          {isLive && data.bases && (
            <div className="flex flex-col items-center gap-2 shrink-0">
              <BaseDiamond bases={data.bases} />
              <div className="flex items-center gap-2 text-xs text-white/60">
                <span className="tabular-nums">
                  {data.balls ?? 0}-{data.strikes ?? 0}
                </span>
                <div className="flex items-center gap-1">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className={`h-1.5 w-1.5 rounded-full ${(data.outs ?? 0) > i ? "bg-amber-400" : "bg-white/15"}`} />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {isLive && (data.currentBatter || data.currentPitcher) && (
          <div className="text-xs text-white/50 flex flex-col gap-0.5">
            {data.currentPitcher && <span>Pitching: {data.currentPitcher}</span>}
            {data.currentBatter && <span>At bat: {data.currentBatter}</span>}
          </div>
        )}
      </div>

      <Linescore detail={data} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white/40">Recent Plays</h2>
          <RecentPlays plays={data.recentPlays} />
        </section>

        <div className="flex flex-col gap-6">
          <section className="flex flex-col gap-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white/40">Top Performers</h2>
            <TopPerformers performers={data.topPerformers} detail={data} />
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white/40">Matchup Analytics</h2>
            <MismatchList mismatches={data.mismatches} />
          </section>
        </div>
      </div>
    </main>
  );
}
