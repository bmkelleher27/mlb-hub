"use client";

import Link from "next/link";
import { useState } from "react";
import { DateNav } from "@/components/DateNav";
import { LiveWire } from "@/components/LiveWire";
import { ScoreboardGrid } from "@/components/ScoreboardGrid";
import { todayMlbDate } from "@/lib/date";

export default function Home() {
  const [date, setDate] = useState(todayMlbDate());

  return (
    <div className="flex flex-col flex-1">
      <LiveWire date={date} />
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-6 flex flex-col gap-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-xl font-bold tracking-tight">MLB Hub</h1>
            <p className="text-xs text-white/40">Today&apos;s scores, matchups, and oddities</p>
          </div>
          <div className="flex items-center gap-4">
            <DateNav date={date} onChange={setDate} />
            <Link href="/recap" className="rounded-full border border-surface-border px-3 py-1.5 text-xs font-medium text-white/70 hover:bg-white/5">
              Recap
            </Link>
          </div>
        </div>
        <ScoreboardGrid date={date} />
      </main>
    </div>
  );
}
