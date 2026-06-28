import { mlbGet } from "./client";
import type { ScheduleGame, ScheduleResponse } from "./types";

/** Today's schedule, hydrated with linescore/probable pitchers in a single call. */
export async function getSchedule(date: string, ttlMs: number): Promise<ScheduleGame[]> {
  const path = `/api/v1/schedule?sportId=1&date=${date}&hydrate=linescore,team,probablePitcher,decisions`;
  const data = await mlbGet<ScheduleResponse>(path, ttlMs);
  return data.dates[0]?.games ?? [];
}

export function hasLiveGames(games: ScheduleGame[]): boolean {
  return games.some((g) => g.status.abstractGameState === "Live");
}
