import useSWR from "swr";
import { jsonFetcher } from "@/lib/swrFetcher";
import type { GameDetail } from "@/lib/mlb/types";

export function useGameDetail(gamePk: number, isLive: boolean) {
  return useSWR<GameDetail>(isLive ? `/api/game/${gamePk}` : null, jsonFetcher, {
    refreshInterval: 10000,
    revalidateOnFocus: false,
  });
}
