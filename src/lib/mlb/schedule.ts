import type { GameSummary, InningLine, ScheduleResponse } from "./types";

const STATS_API_BASE = "https://statsapi.mlb.com/api/v1";

// Schedule is polled by every visitor's browser; a short shared
// revalidate window means we hit the upstream MLB API at most once
// every few seconds regardless of how many people are looking at the
// site, instead of once per visitor per poll.
const SCHEDULE_REVALIDATE_SECONDS = 15;

interface RawTeamRef {
  team: { id: number; name: string; abbreviation: string };
  score?: number;
  probablePitcher?: { id: number; fullName: string };
}

interface RawInning {
  num: number;
  away?: { runs?: number };
  home?: { runs?: number };
}

interface RawGame {
  gamePk: number;
  gameDate: string;
  venue: { name: string };
  status: {
    abstractGameState: string;
    detailedState: string;
  };
  teams: { away: RawTeamRef; home: RawTeamRef };
  linescore?: {
    currentInning?: number;
    inningHalf?: string;
    innings?: RawInning[];
    teams?: {
      away?: { runs?: number; hits?: number; errors?: number };
      home?: { runs?: number; hits?: number; errors?: number };
    };
  };
}

interface RawSchedule {
  dates: { date: string; games: RawGame[] }[];
}

function shapeTeam(ref: RawTeamRef) {
  return {
    id: ref.team.id,
    name: ref.team.name,
    abbreviation: ref.team.abbreviation,
    score: typeof ref.score === "number" ? ref.score : null,
  };
}

function shapeProbablePitcher(ref: RawTeamRef) {
  if (!ref.probablePitcher) return null;
  return { id: ref.probablePitcher.id, name: ref.probablePitcher.fullName };
}

function shapeGame(raw: RawGame): GameSummary {
  const innings: InningLine[] = (raw.linescore?.innings ?? []).map((inn) => ({
    num: inn.num,
    away: typeof inn.away?.runs === "number" ? inn.away.runs : null,
    home: typeof inn.home?.runs === "number" ? inn.home.runs : null,
  }));

  return {
    gamePk: raw.gamePk,
    gameDate: raw.gameDate,
    venue: raw.venue?.name ?? "",
    status: {
      // Narrowed to our union; anything unexpected falls back to Preview
      // so the UI never crashes on an unrecognized MLB status.
      abstract:
        raw.status.abstractGameState === "Live" ||
        raw.status.abstractGameState === "Final"
          ? (raw.status.abstractGameState as "Live" | "Final")
          : "Preview",
      detail: raw.status.detailedState,
    },
    away: shapeTeam(raw.teams.away),
    home: shapeTeam(raw.teams.home),
    probablePitchers: {
      away: shapeProbablePitcher(raw.teams.away),
      home: shapeProbablePitcher(raw.teams.home),
    },
    lineScore: raw.linescore
      ? {
          currentInning: raw.linescore.currentInning ?? 0,
          inningHalf:
            raw.linescore.inningHalf === "Top" || raw.linescore.inningHalf === "Bottom"
              ? raw.linescore.inningHalf
              : null,
          innings,
          totals: {
            away: {
              runs: raw.linescore.teams?.away?.runs ?? null,
              hits: raw.linescore.teams?.away?.hits ?? null,
              errors: raw.linescore.teams?.away?.errors ?? null,
            },
            home: {
              runs: raw.linescore.teams?.home?.runs ?? null,
              hits: raw.linescore.teams?.home?.hits ?? null,
              errors: raw.linescore.teams?.home?.errors ?? null,
            },
          },
        }
      : null,
  };
}

export async function fetchSchedule(date: string): Promise<ScheduleResponse> {
  const url = `${STATS_API_BASE}/schedule?sportId=1&date=${date}&hydrate=team,linescore,probablePitcher`;

  const res = await fetch(url, {
    next: { revalidate: SCHEDULE_REVALIDATE_SECONDS },
  });

  if (!res.ok) {
    throw new Error(`MLB schedule request failed: ${res.status}`);
  }

  const raw: RawSchedule = await res.json();
  const games = (raw.dates[0]?.games ?? []).map(shapeGame);

  // MLB schedules doubleheaders/split squads with duplicate-looking
  // matchups; gamePk is the only reliable identity, so we key on it
  // rather than team ids when sorting.
  games.sort((a, b) => new Date(a.gameDate).getTime() - new Date(b.gameDate).getTime());

  return { date, games };
}
