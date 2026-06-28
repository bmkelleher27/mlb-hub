"use client";

import { useState } from "react";
import useSWR from "swr";
import { jsonFetcher } from "@/lib/swrFetcher";
import type { ScheduleResponse } from "@/lib/mlb/types";
import { addDays, formatDateHeading, todayMlbDateString } from "@/lib/date";
import { GameCard } from "./GameCard";

export function ScoreboardGrid({ initialDate, initialSchedule }: {
  initialDate: string;
  initialSchedule: ScheduleResponse;
}) {
  const [date, setDate] = useState(initialDate);
  const isToday = date === todayMlbDateString();

  const { data } = useSWR<ScheduleResponse>(
    `/api/schedule?date=${date}`,
    jsonFetcher,
    {
      fallbackData: date === initialDate ? initialSchedule : undefined,
      refreshInterval: (latest) =>
        isToday && latest?.games.some((g) => g.status.abstract === "Live") ? 15000 : 60000,
      revalidateOnFocus: false,
    }
  );

  const games = data?.games ?? [];

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <button
          className="rounded-md border border-border px-2.5 py-1 text-sm text-muted hover:text-foreground"
          onClick={() => setDate((d) => addDays(d, -1))}
        >
          ← Prev
        </button>
        <div className="text-center">
          <h2 className="text-lg font-semibold">{formatDateHeading(date)}</h2>
          {!isToday && (
            <button
              className="text-xs text-accent-ball hover:underline"
              onClick={() => setDate(todayMlbDateString())}
            >
              jump to today
            </button>
          )}
        </div>
        <button
          className="rounded-md border border-border px-2.5 py-1 text-sm text-muted hover:text-foreground"
          onClick={() => setDate((d) => addDays(d, 1))}
        >
          Next →
        </button>
      </div>

      {games.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted">No games scheduled for this day.</p>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {games.map((game) => (
            <GameCard key={game.gamePk} game={game} />
          ))}
        </div>
      )}
    </div>
  );
}
