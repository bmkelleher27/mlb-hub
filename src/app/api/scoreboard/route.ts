import type { NextRequest } from "next/server";
import { computeGameMismatches } from "@/lib/analytics/mismatches";
import { isValidDateString, todayMlbDate } from "@/lib/date";
import { getLiveFeed } from "@/lib/mlb/game";
import { getSchedule } from "@/lib/mlb/schedule";
import { buildGameSummary } from "@/lib/view-models";
import { withTimeout } from "@/lib/with-timeout";

export async function GET(request: NextRequest) {
  const dateParam = request.nextUrl.searchParams.get("date");
  const date = dateParam && isValidDateString(dateParam) ? dateParam : todayMlbDate();

  const games = await getSchedule(date, 8_000);
  const summaries = games.map(buildGameSummary);

  await Promise.allSettled(
    games.map(async (game, i) => {
      if (game.status.abstractGameState !== "Live") return;
      const feed = await withTimeout(getLiveFeed(game.gamePk, 8_000), 4_000);
      const mismatches = await withTimeout(computeGameMismatches(feed), 4_000);
      if (mismatches[0]) summaries[i].mismatchTeaser = mismatches[0].headline;
    }),
  );

  return Response.json({ date, games: summaries });
}
