import { getPerson } from "@/lib/mlb/people";
import { getPlatoonSplits, getSeasonHitting, getVsPitcherCareer, type Hand } from "@/lib/mlb/stats";
import type { Boxscore, LiveFeed } from "@/lib/mlb/types";

export interface Mismatch {
  kind: "platoon" | "history";
  batterId: number;
  batterName: string;
  pitcherId: number;
  pitcherName: string;
  battingTeamId: number;
  headline: string;
  detail: string;
  /** Higher = more notable. Used for sorting/picking the scoreboard teaser. */
  magnitude: number;
}

const MIN_SPLIT_PA = 25;
const MIN_HISTORY_PA = 8;
const PLATOON_OPS_THRESHOLD = 0.1;
const HISTORY_OPS_THRESHOLD = 0.15;
const LINEUP_DEPTH = 5;

function num(v: number | string | undefined): number | undefined {
  if (v === undefined) return undefined;
  const n = typeof v === "number" ? v : Number.parseFloat(v);
  return Number.isFinite(n) ? n : undefined;
}

/** Conventional baseball notation: drop the leading zero under 1.000 (".750"), keep it at or above ("1.500"). */
function formatOps(value: number): string {
  const fixed = value.toFixed(3);
  return value < 1 ? fixed.slice(1) : fixed;
}

function startingPitcherId(box: Boxscore, side: "home" | "away", feed: LiveFeed): number | undefined {
  const fromBoxscore = box.teams[side].pitchers?.[0];
  if (fromBoxscore) return fromBoxscore;
  return feed.gameData.probablePitchers?.[side]?.id;
}

async function platoonMismatch(batterId: number, batterName: string, pitcherId: number, pitcherName: string, battingTeamId: number, pitcherHand: Hand, season: number): Promise<Mismatch | undefined> {
  const [splits, overall] = await Promise.all([getPlatoonSplits(batterId, season), getSeasonHitting(batterId, season)]);
  const split = pitcherHand === "L" ? splits.vl : splits.vr;
  const splitOps = num(split?.stat.ops);
  const splitPa = num(split?.stat.plateAppearances) ?? 0;
  const overallOps = num(overall?.stat.ops);
  if (splitOps === undefined || overallOps === undefined || splitPa < MIN_SPLIT_PA) return undefined;

  const diff = splitOps - overallOps;
  if (Math.abs(diff) < PLATOON_OPS_THRESHOLD) return undefined;

  const handLabel = pitcherHand === "L" ? "lefties" : "righties";
  const favors = diff > 0 ? "batter" : "pitcher";
  const headline =
    favors === "batter"
      ? `${batterName} feasts on ${handLabel}`
      : `${batterName} struggles vs ${handLabel}`;
  const detail =
    favors === "batter"
      ? `${batterName} posts a ${formatOps(splitOps)} OPS vs ${handLabel} this season, well above his ${formatOps(overallOps)} overall mark — and ${pitcherName} throws ${pitcherHand === "L" ? "left" : "right"}-handed tonight.`
      : `${batterName} is down to a ${formatOps(splitOps)} OPS vs ${handLabel} this season (vs ${formatOps(overallOps)} overall) — exactly ${pitcherName}'s throwing side tonight.`;

  return {
    kind: "platoon",
    batterId,
    batterName,
    pitcherId,
    pitcherName,
    battingTeamId,
    headline,
    detail,
    magnitude: Math.abs(diff),
  };
}

async function historyMismatch(batterId: number, batterName: string, pitcherId: number, pitcherName: string, battingTeamId: number, season: number): Promise<Mismatch | undefined> {
  const [career, overall] = await Promise.all([getVsPitcherCareer(batterId, pitcherId), getSeasonHitting(batterId, season)]);
  const pa = num(career?.stat.plateAppearances) ?? 0;
  const careerOps = num(career?.stat.ops);
  const overallOps = num(overall?.stat.ops);
  if (pa < MIN_HISTORY_PA || careerOps === undefined || overallOps === undefined) return undefined;

  const diff = careerOps - overallOps;
  if (Math.abs(diff) < HISTORY_OPS_THRESHOLD) return undefined;

  const hits = career?.stat.hits;
  const atBats = career?.stat.atBats;
  const favors = diff > 0 ? "batter" : "pitcher";
  const headline = favors === "batter" ? `${batterName} owns ${pitcherName}` : `${pitcherName} owns ${batterName}`;
  const detail = `${batterName} is ${hits}-for-${atBats} (${formatOps(careerOps)} OPS) lifetime against ${pitcherName} in ${pa} plate appearances.`;

  return {
    kind: "history",
    batterId,
    batterName,
    pitcherId,
    pitcherName,
    battingTeamId,
    headline,
    detail,
    magnitude: Math.abs(diff),
  };
}

async function mismatchesForLineup(feed: LiveFeed, battingSide: "home" | "away"): Promise<Mismatch[]> {
  const box = feed.liveData.boxscore;
  const pitchingSide = battingSide === "home" ? "away" : "home";
  const pitcherId = startingPitcherId(box, pitchingSide, feed);
  const battingOrder = box.teams[battingSide].battingOrder?.slice(0, LINEUP_DEPTH) ?? [];
  if (!pitcherId || battingOrder.length === 0) return [];

  const pitcher = await getPerson(pitcherId);
  if (!pitcher?.pitchHand) return [];
  const season = new Date().getFullYear();
  const battingTeamId = feed.gameData.teams[battingSide].id;
  const pitcherHand = pitcher.pitchHand.code;

  const results = await Promise.all(
    battingOrder.map(async (batterId) => {
      const batter = box.teams[battingSide].players[`ID${batterId}`]?.person;
      const batterName = batter?.fullName ?? `#${batterId}`;
      const [platoon, history] = await Promise.all([
        platoonMismatch(batterId, batterName, pitcherId, pitcher.fullName, battingTeamId, pitcherHand, season).catch(() => undefined),
        historyMismatch(batterId, batterName, pitcherId, pitcher.fullName, battingTeamId, season).catch(() => undefined),
      ]);
      return [platoon, history].filter((m): m is Mismatch => !!m);
    }),
  );

  return results.flat();
}

export async function computeGameMismatches(feed: LiveFeed): Promise<Mismatch[]> {
  const [home, away] = await Promise.all([mismatchesForLineup(feed, "home"), mismatchesForLineup(feed, "away")]);
  return [...home, ...away].sort((a, b) => b.magnitude - a.magnitude);
}
