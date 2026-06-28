import { mlbGet } from "./client";
import type { LiveFeed, OffenseState } from "./types";

export async function getLiveFeed(gamePk: number, ttlMs: number): Promise<LiveFeed> {
  return mlbGet<LiveFeed>(`/api/v1.1/game/${gamePk}/feed/live`, ttlMs);
}

export interface BaseState {
  first: boolean;
  second: boolean;
  third: boolean;
}

export function baseStateFromOffense(offense?: OffenseState): BaseState {
  return {
    first: !!offense?.first,
    second: !!offense?.second,
    third: !!offense?.third,
  };
}
