import { mlbGet } from "./client";
import type { StatsResponse, StatSplit } from "./types";

const HOUR_MS = 1000 * 60 * 60;

export type Hand = "L" | "R";

/** Season-to-date splits vs left- and right-handed pitching for a hitter. */
export async function getPlatoonSplits(personId: number, season: number): Promise<{ vl?: StatSplit; vr?: StatSplit }> {
  const path = `/api/v1/people/${personId}/stats?stats=statSplits&sitCodes=vl,vr&group=hitting&season=${season}`;
  const data = await mlbGet<StatsResponse>(path, HOUR_MS);
  const splits = data.stats[0]?.splits ?? [];
  return {
    vl: splits.find((s) => s.sitCode === "vl"),
    vr: splits.find((s) => s.sitCode === "vr"),
  };
}

export async function getSeasonSabermetrics(
  personId: number,
  season: number,
  group: "hitting" | "pitching",
): Promise<Record<string, number | string> | undefined> {
  const path = `/api/v1/people/${personId}/stats?stats=sabermetrics&group=${group}&season=${season}`;
  const data = await mlbGet<StatsResponse>(path, HOUR_MS);
  return data.stats[0]?.splits[0]?.stat;
}

/** Career batter-vs-pitcher aggregate (small samples, but fun for "history mismatch" oddities). */
export async function getVsPitcherCareer(batterId: number, pitcherId: number): Promise<StatSplit | undefined> {
  const path = `/api/v1/people/${batterId}/stats?stats=vsPlayerTotal&opposingPlayerId=${pitcherId}&group=hitting`;
  const data = await mlbGet<StatsResponse>(path, HOUR_MS);
  return data.stats[0]?.splits[0];
}

export async function getSeasonHitting(personId: number, season: number): Promise<StatSplit | undefined> {
  const path = `/api/v1/people/${personId}/stats?stats=season&group=hitting&season=${season}`;
  const data = await mlbGet<StatsResponse>(path, HOUR_MS);
  return data.stats[0]?.splits[0];
}
