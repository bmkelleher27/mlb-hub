import { formatGameTime } from "@/lib/date";
import { colorsForTeam, type TeamColors } from "@/lib/mlb/team-colors";
import type { GameAbstractState, LiveFeed, ScheduleGame } from "@/lib/mlb/types";

export interface TeamSideSummary {
  id: number;
  abbr: string;
  name: string;
  score: number;
  colors: TeamColors;
  probablePitcher?: string;
  isWinner?: boolean;
}

export interface BaseState {
  first: boolean;
  second: boolean;
  third: boolean;
}

export interface GameSummary {
  gamePk: number;
  gameDate: string;
  startTimeLabel: string;
  status: GameAbstractState;
  detailedState: string;
  venue: string;
  away: TeamSideSummary;
  home: TeamSideSummary;
  inningLabel?: string;
  outs?: number;
  balls?: number;
  strikes?: number;
  bases?: BaseState;
  currentBatter?: string;
  currentPitcher?: string;
  /** Set by the scoreboard route once mismatch analytics have been computed. */
  mismatchTeaser?: string;
}

function teamSide(side: ScheduleGame["teams"]["home"]): TeamSideSummary {
  return {
    id: side.team.id,
    abbr: side.team.abbreviation ?? side.team.name.slice(0, 3).toUpperCase(),
    name: side.team.name,
    score: side.score ?? 0,
    colors: colorsForTeam(side.team.id),
    probablePitcher: side.probablePitcher?.fullName,
    isWinner: side.isWinner,
  };
}

function inningLabel(game: ScheduleGame): string | undefined {
  const ls = game.linescore;
  if (!ls?.currentInningOrdinal) return undefined;
  if (game.status.abstractGameState === "Final") {
    return ls.scheduledInnings && ls.currentInning && ls.currentInning > ls.scheduledInnings
      ? `Final/${ls.currentInning}`
      : "Final";
  }
  const half = ls.isTopInning ? "Top" : "Bot";
  return `${half} ${ls.currentInningOrdinal}`;
}

export function buildGameSummary(game: ScheduleGame): GameSummary {
  const ls = game.linescore;
  const offense = ls?.offense;
  return {
    gamePk: game.gamePk,
    gameDate: game.gameDate,
    startTimeLabel: formatGameTime(game.gameDate),
    status: game.status.abstractGameState,
    detailedState: game.status.detailedState,
    venue: game.venue?.name ?? "",
    away: teamSide(game.teams.away),
    home: teamSide(game.teams.home),
    inningLabel: inningLabel(game),
    outs: ls?.outs,
    balls: ls?.balls,
    strikes: ls?.strikes,
    bases:
      game.status.abstractGameState === "Live"
        ? { first: !!offense?.first, second: !!offense?.second, third: !!offense?.third }
        : undefined,
    currentBatter: offense?.batter?.fullName,
    currentPitcher: offense?.pitcher?.fullName,
  };
}

export interface InningLine {
  num: number;
  away?: number;
  home?: number;
}

export interface RecentPlay {
  description: string;
  inningLabel: string;
  isScoring: boolean;
}

export interface TopPerformerSummary {
  name: string;
  summary: string;
  teamId: number;
}

export interface LineTotal {
  runs: number;
  hits: number;
  errors: number;
}

export interface GameDetail {
  gamePk: number;
  status: GameAbstractState;
  detailedState: string;
  startTimeLabel: string;
  venue: string;
  away: TeamSideSummary;
  home: TeamSideSummary;
  awayLine: LineTotal;
  homeLine: LineTotal;
  inningLabel?: string;
  outs?: number;
  balls?: number;
  strikes?: number;
  bases?: BaseState;
  currentBatter?: string;
  currentPitcher?: string;
  innings: InningLine[];
  recentPlays: RecentPlay[];
  topPerformers: TopPerformerSummary[];
}

export function buildGameDetail(feed: LiveFeed): GameDetail {
  const ls = feed.liveData.linescore;
  const offense = ls.offense;
  const teams = feed.gameData.teams;

  const innings: InningLine[] = ls.innings.map((inning) => ({
    num: inning.num,
    away: inning.away.runs,
    home: inning.home.runs,
  }));

  const recentPlays: RecentPlay[] = feed.liveData.plays.allPlays
    .filter((p) => p.about.isComplete)
    .slice(-12)
    .reverse()
    .map((p) => ({
      description: p.result.description,
      inningLabel: `${p.about.isTopInning ? "Top" : "Bot"} ${p.about.inning}`,
      isScoring: !!p.about.isScoringPlay,
    }));

  const topPerformers: TopPerformerSummary[] = (feed.liveData.boxscore.topPerformers ?? []).map((tp) => ({
    name: tp.player.person.fullName,
    summary: tp.player.stats.batting?.summary ?? tp.player.stats.pitching?.summary ?? "",
    teamId: tp.player.parentTeamId,
  }));

  return {
    gamePk: feed.gamePk,
    status: feed.gameData.status.abstractGameState,
    detailedState: feed.gameData.status.detailedState,
    startTimeLabel: feed.gameData.datetime?.dateTime ? formatGameTime(feed.gameData.datetime.dateTime) : "",
    venue: feed.gameData.venue?.name ?? "",
    away: {
      id: teams.away.id,
      abbr: teams.away.abbreviation,
      name: teams.away.name,
      score: ls.teams?.away.runs ?? 0,
      colors: colorsForTeam(teams.away.id),
    },
    home: {
      id: teams.home.id,
      abbr: teams.home.abbreviation,
      name: teams.home.name,
      score: ls.teams?.home.runs ?? 0,
      colors: colorsForTeam(teams.home.id),
    },
    awayLine: { runs: ls.teams?.away.runs ?? 0, hits: ls.teams?.away.hits ?? 0, errors: ls.teams?.away.errors ?? 0 },
    homeLine: { runs: ls.teams?.home.runs ?? 0, hits: ls.teams?.home.hits ?? 0, errors: ls.teams?.home.errors ?? 0 },
    outs: ls.outs,
    balls: ls.balls,
    strikes: ls.strikes,
    bases:
      feed.gameData.status.abstractGameState === "Live"
        ? { first: !!offense?.first, second: !!offense?.second, third: !!offense?.third }
        : undefined,
    currentBatter: offense?.batter?.fullName,
    currentPitcher: offense?.pitcher?.fullName,
    innings,
    recentPlays,
    topPerformers,
  };
}
