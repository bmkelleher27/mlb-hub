"use client";

import Link from "next/link";
import { useState } from "react";
import { DateNav } from "@/components/DateNav";
import { OddityCard } from "@/components/recap/OddityCard";
import type { RecapGame, RecapOddity } from "@/app/api/recap/route";
import { todayMlbDate } from "@/lib/date";
import { ODDITY_SECTIONS } from "@/lib/oddities/groups";
import { usePolling } from "@/lib/use-polling";

interface RecapResponse {
  date: string;
  games: RecapGame[];
  oddities: RecapOddity[];
  gamesRemaining: number;
}

export default function RecapPage() {
  const [date, setDate] = useState(todayMlbDate());
  const { data, error } = usePolling<RecapResponse>(`/api/recap?date=${date}`, 60_000);

  return (
    <main className="max-w-5xl mx-auto px-4 py-6 flex flex-col gap-6">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <Link href="/" className="text-sm text-white/50 hover:text-white/80">
            ← Scoreboard
          </Link>
          <h1 className="text-xl font-bold tracking-tight mt-1">Daily Recap</h1>
        </div>
        <div className="mt-5">
          <DateNav date={date} onChange={setDate} />
        </div>
      </div>

      {error && !data && <p className="text-white/50 text-sm">Couldn&apos;t load the recap. Retrying…</p>}
      {!data && !error && <p className="text-white/50 text-sm">Loading recap…</p>}

      {data && (
        <>
          {data.games.length === 0 ? (
            <p className="text-white/50 text-sm">No completed games for this date yet.</p>
          ) : (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {data.games.map((g) => (
                <Link
                  key={g.gamePk}
                  href={`/games/${g.gamePk}`}
                  className="shrink-0 rounded-lg border border-surface-border bg-surface px-3 py-1.5 text-xs whitespace-nowrap hover:bg-white/5"
                >
                  <span style={{ color: g.away.color }} className="font-semibold">
                    {g.away.abbr} {g.away.score}
                  </span>
                  <span className="text-white/30 mx-1">@</span>
                  <span style={{ color: g.home.color }} className="font-semibold">
                    {g.home.abbr} {g.home.score}
                  </span>
                </Link>
              ))}
            </div>
          )}

          {data.gamesRemaining > 0 && (
            <p className="text-xs text-white/40">
              {data.gamesRemaining} game{data.gamesRemaining === 1 ? "" : "s"} still in progress — check back for more oddities.
            </p>
          )}

          {data.oddities.length === 0 ? (
            <p className="text-white/50 text-sm">No oddities detected yet for this date.</p>
          ) : (
            <div className="flex flex-col gap-8">
              {ODDITY_SECTIONS.map((section) => {
                const items = data.oddities.filter((o) => section.types.includes(o.type));
                if (items.length === 0) return null;
                return (
                  <section key={section.title} className="flex flex-col gap-3">
                    <h2 className="text-sm font-semibold uppercase tracking-wider text-white/40">{section.title}</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {items.map((oddity, i) => (
                        <OddityCard key={i} oddity={oddity} game={data.games.find((g) => g.gamePk === oddity.gamePk)} />
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </>
      )}
    </main>
  );
}
