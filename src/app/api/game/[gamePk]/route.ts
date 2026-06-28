import { NextResponse } from "next/server";
import { fetchGameDetail } from "@/lib/mlb/liveFeed";

export async function GET(
  _request: Request,
  ctx: RouteContext<"/api/game/[gamePk]">
) {
  const { gamePk } = await ctx.params;
  const gamePkNum = Number(gamePk);

  if (!Number.isInteger(gamePkNum)) {
    return NextResponse.json({ error: "Invalid gamePk" }, { status: 400 });
  }

  try {
    const detail = await fetchGameDetail(gamePkNum);
    return NextResponse.json(detail);
  } catch (error) {
    console.error("Failed to fetch game detail", error);
    return NextResponse.json({ error: "Failed to fetch game detail" }, { status: 502 });
  }
}
