import { computeGameMismatches } from "@/lib/analytics/mismatches";
import { getLiveFeed } from "@/lib/mlb/game";
import { buildGameDetail } from "@/lib/view-models";

export async function GET(_request: Request, { params }: { params: Promise<{ gamePk: string }> }) {
  const { gamePk: gamePkParam } = await params;
  const gamePk = Number.parseInt(gamePkParam, 10);
  if (!Number.isFinite(gamePk)) {
    return Response.json({ error: "invalid gamePk" }, { status: 400 });
  }

  const feed = await getLiveFeed(gamePk, 8_000);
  const detail = buildGameDetail(feed);
  const mismatches = feed.gameData.status.abstractGameState === "Preview" ? [] : await computeGameMismatches(feed).catch(() => []);

  return Response.json({ ...detail, mismatches });
}
