import type { NextRequest } from "next/server";
import { isValidDateString, todayMlbDate } from "@/lib/date";
import { getCompletedGamesForDate, getOdditiesForDate, isGameComputed, storeGameOddities } from "@/lib/db";
import { getLiveFeed } from "@/lib/mlb/game";
import { getSchedule } from "@/lib/mlb/schedule";
import { colorsForTeam } from "@/lib/mlb/team-colors";
import { detectOddities, type OddityType } from "@/lib/oddities/detect";
import { withTimeout } from "@/lib/with-timeout";

export interface RecapGame {
  gamePk: number;
  away: { abbr: string; color: string; score: number };
  home: { abbr: string; color: string; score: number };
}

export interface RecapOddity {
  gamePk: number;
  type: OddityType;
  headline: string;
  detail: string;
  value: number;
}

export async function GET(request: NextRequest) {
  const dateParam = request.nextUrl.searchParams.get("date");
  const date = dateParam && isValidDateString(dateParam) ? dateParam : todayMlbDate();

  const games = await getSchedule(date, 8_000);
  const finalGames = games.filter((g) => g.status.abstractGameState === "Final" && !isGameComputed(g.gamePk));

  await Promise.allSettled(
    finalGames.map(async (game) => {
      const feed = await withTimeout(getLiveFeed(game.gamePk, 8_000), 6_000);
      const oddities = detectOddities(feed);
      const away = feed.gameData.teams.away;
      const home = feed.gameData.teams.home;
      storeGameOddities(
        date,
        game.gamePk,
        { teamId: away.id, abbr: away.abbreviation, score: feed.liveData.linescore.teams?.away.runs ?? 0 },
        { teamId: home.id, abbr: home.abbreviation, score: feed.liveData.linescore.teams?.home.runs ?? 0 },
        oddities,
      );
    }),
  );

  const storedGames = getCompletedGamesForDate(date);
  const gameByPk = new Map<number, RecapGame>(
    storedGames.map((g) => [
      g.game_pk,
      {
        gamePk: g.game_pk,
        away: { abbr: g.away_abbr, color: colorsForTeam(g.away_team_id).primary, score: g.away_score },
        home: { abbr: g.home_abbr, color: colorsForTeam(g.home_team_id).primary, score: g.home_score },
      },
    ]),
  );

  const oddities: RecapOddity[] = getOdditiesForDate(date).map((o) => ({
    gamePk: o.game_pk,
    type: o.type as OddityType,
    headline: o.headline,
    detail: o.detail,
    value: o.value,
  }));

  return Response.json({
    date,
    games: Array.from(gameByPk.values()),
    oddities,
    gamesRemaining: games.length - storedGames.length,
  });
}
