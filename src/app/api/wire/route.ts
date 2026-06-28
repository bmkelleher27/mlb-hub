import type { NextRequest } from "next/server";
import { isValidDateString, todayMlbDate } from "@/lib/date";
import { getLiveFeed } from "@/lib/mlb/game";
import { getSchedule } from "@/lib/mlb/schedule";
import { colorsForTeam } from "@/lib/mlb/team-colors";
import { withTimeout } from "@/lib/with-timeout";

export interface WireItem {
  gamePk: number;
  matchup: string;
  inningLabel: string;
  description: string;
  isScoring: boolean;
  awayScore: number;
  homeScore: number;
  timestamp: string;
  away: { abbr: string; color: string };
  home: { abbr: string; color: string };
}

export async function GET(request: NextRequest) {
  const dateParam = request.nextUrl.searchParams.get("date");
  const date = dateParam && isValidDateString(dateParam) ? dateParam : todayMlbDate();
  const games = await getSchedule(date, 8_000);
  const live = games.filter((g) => g.status.abstractGameState === "Live");

  const items: WireItem[] = [];
  await Promise.allSettled(
    live.map(async (game) => {
      const feed = await withTimeout(getLiveFeed(game.gamePk, 8_000), 4_000);
      const plays = feed.liveData.plays.allPlays.filter((p) => p.about.isComplete);
      const latest = plays[plays.length - 1];
      if (!latest) return;
      const ls = feed.liveData.linescore;
      const half = ls.isTopInning ? "T" : "B";
      items.push({
        gamePk: game.gamePk,
        matchup: `${feed.gameData.teams.away.abbreviation} @ ${feed.gameData.teams.home.abbreviation}`,
        inningLabel: `${half}${ls.currentInning ?? ""}`,
        description: latest.result.description,
        isScoring: !!latest.about.isScoringPlay,
        awayScore: latest.result.awayScore ?? 0,
        homeScore: latest.result.homeScore ?? 0,
        timestamp: latest.playEndTime ?? new Date().toISOString(),
        away: { abbr: feed.gameData.teams.away.abbreviation, color: colorsForTeam(feed.gameData.teams.away.id).primary },
        home: { abbr: feed.gameData.teams.home.abbreviation, color: colorsForTeam(feed.gameData.teams.home.id).primary },
      });
    }),
  );

  items.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  return Response.json({ items });
}
