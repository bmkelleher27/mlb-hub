import type { Boxscore, LiveFeed, Play } from "@/lib/mlb/types";

export type OddityType =
  | "pitch_streak"
  | "velocity"
  | "spin_rate"
  | "exit_velocity"
  | "long_at_bat"
  | "multi_k"
  | "multi_hr"
  | "stolen_base"
  | "comeback";

export interface Oddity {
  type: OddityType;
  gamePk: number;
  headline: string;
  detail: string;
  value: number;
}

const PITCH_STREAK_MIN = 5;

function sombrero(k: number): string {
  if (k >= 7) return "septuple sombrero";
  if (k === 6) return "titanium sombrero";
  if (k === 5) return "platinum sombrero";
  return "golden sombrero";
}

function allPitchesInOrder(plays: Play[]) {
  return plays
    .slice()
    .sort((a, b) => a.about.atBatIndex - b.about.atBatIndex)
    .flatMap((play) =>
      play.playEvents
        .filter((e) => e.isPitch)
        .map((event) => ({ play, event })),
    );
}

function detectPitchStreaks(feed: LiveFeed): Oddity[] {
  const pitches = allPitchesInOrder(feed.liveData.plays.allPlays);
  const current = new Map<number, { code: string; description: string; count: number }>();
  const best = new Map<number, { code: string; description: string; count: number; pitcherName: string }>();

  for (const { play, event } of pitches) {
    const type = event.details.type;
    if (!type?.code) continue;
    const pitcherId = play.matchup.pitcher.id;
    const streak = current.get(pitcherId);
    const next = streak && streak.code === type.code ? streak.count + 1 : 1;
    current.set(pitcherId, { code: type.code, description: type.description, count: next });

    const bestSoFar = best.get(pitcherId);
    if (!bestSoFar || next > bestSoFar.count) {
      best.set(pitcherId, { code: type.code, description: type.description, count: next, pitcherName: play.matchup.pitcher.fullName });
    }
  }

  const oddities: Oddity[] = [];
  for (const entry of best.values()) {
    if (entry.count < PITCH_STREAK_MIN) continue;
    const plural = entry.description.toLowerCase().endsWith("s") ? entry.description : `${entry.description}s`;
    oddities.push({
      type: "pitch_streak",
      gamePk: feed.gamePk,
      headline: `${entry.pitcherName} threw ${entry.count} straight ${entry.description.toLowerCase()}s`,
      detail: `${entry.pitcherName} fed hitters ${entry.count} consecutive ${plural.toLowerCase()} in a row without breaking the pattern.`,
      value: entry.count,
    });
  }
  return oddities;
}

function detectVelocityExtremes(feed: LiveFeed): Oddity[] {
  const pitches = allPitchesInOrder(feed.liveData.plays.allPlays);
  let fastest: { speed: number; type: string; pitcher: string } | undefined;
  let highestSpin: { spin: number; type: string; pitcher: string } | undefined;

  for (const { play, event } of pitches) {
    const speed = event.pitchData?.startSpeed;
    const spin = event.pitchData?.breaks?.spinRate;
    const typeDesc = event.details.type?.description ?? "pitch";
    const pitcher = play.matchup.pitcher.fullName;
    if (speed && (!fastest || speed > fastest.speed)) fastest = { speed, type: typeDesc, pitcher };
    if (spin && (!highestSpin || spin > highestSpin.spin)) highestSpin = { spin, type: typeDesc, pitcher };
  }

  const oddities: Oddity[] = [];
  if (fastest) {
    oddities.push({
      type: "velocity",
      gamePk: feed.gamePk,
      headline: `${fastest.pitcher} hit ${fastest.speed.toFixed(1)} mph`,
      detail: `The fastest pitch of the game was a ${fastest.speed.toFixed(1)} mph ${fastest.type.toLowerCase()} from ${fastest.pitcher}.`,
      value: fastest.speed,
    });
  }
  if (highestSpin) {
    oddities.push({
      type: "spin_rate",
      gamePk: feed.gamePk,
      headline: `${highestSpin.pitcher} spun one at ${Math.round(highestSpin.spin)} rpm`,
      detail: `${highestSpin.pitcher} generated ${Math.round(highestSpin.spin)} rpm of spin on a ${highestSpin.type.toLowerCase()}, the highest of the game.`,
      value: highestSpin.spin,
    });
  }
  return oddities;
}

function detectExitVelocity(feed: LiveFeed): Oddity[] {
  let hardest: { speed: number; batter: string; trajectory?: string; distance?: number } | undefined;

  for (const play of feed.liveData.plays.allPlays) {
    for (const event of play.playEvents) {
      const speed = event.hitData?.launchSpeed;
      if (speed && (!hardest || speed > hardest.speed)) {
        hardest = {
          speed,
          batter: play.matchup.batter.fullName,
          trajectory: event.hitData?.trajectory,
          distance: event.hitData?.totalDistance,
        };
      }
    }
  }

  if (!hardest) return [];
  const trajectory = hardest.trajectory?.replace(/_/g, " ");
  return [
    {
      type: "exit_velocity",
      gamePk: feed.gamePk,
      headline: `${hardest.batter} hit one ${hardest.speed.toFixed(1)} mph`,
      detail: `The hardest hit ball of the game came off ${hardest.batter}'s bat at ${hardest.speed.toFixed(1)} mph${trajectory ? ` (${trajectory})` : ""}.`,
      value: hardest.speed,
    },
  ];
}

function detectLongAtBat(feed: LiveFeed): Oddity[] {
  let longest: { count: number; batter: string; outcome: string } | undefined;

  for (const play of feed.liveData.plays.allPlays) {
    const pitchCount = play.playEvents.filter((e) => e.isPitch).length;
    if (pitchCount > 0 && (!longest || pitchCount > longest.count)) {
      longest = { count: pitchCount, batter: play.matchup.batter.fullName, outcome: play.result.event ?? play.result.description };
    }
  }

  if (!longest || longest.count < 9) return [];
  return [
    {
      type: "long_at_bat",
      gamePk: feed.gamePk,
      headline: `${longest.batter} battled through a ${longest.count}-pitch at-bat`,
      detail: `${longest.batter} saw ${longest.count} pitches in a single at-bat before it ended in a ${longest.outcome.toLowerCase()}.`,
      value: longest.count,
    },
  ];
}

function detectBoxscoreOddities(feed: LiveFeed): Oddity[] {
  const oddities: Oddity[] = [];
  const sides: Boxscore["teams"][keyof Boxscore["teams"]][] = [feed.liveData.boxscore.teams.home, feed.liveData.boxscore.teams.away];

  for (const side of sides) {
    for (const player of Object.values(side.players)) {
      const batting = player.stats.batting;
      if (!batting) continue;
      const k = Number(batting.strikeOuts ?? 0);
      const hr = Number(batting.homeRuns ?? 0);
      const sb = Number(batting.stolenBases ?? 0);
      const name = player.person.fullName;

      if (k >= 4) {
        oddities.push({
          type: "multi_k",
          gamePk: feed.gamePk,
          headline: `${name} struck out ${k} times (${sombrero(k)})`,
          detail: `${name} went down on strikes ${k} times in the game — the ${sombrero(k)}.`,
          value: k,
        });
      }
      if (hr >= 2) {
        oddities.push({
          type: "multi_hr",
          gamePk: feed.gamePk,
          headline: `${name} homered ${hr} times`,
          detail: `${name} went deep ${hr} times in the same game.`,
          value: hr,
        });
      }
      if (sb >= 3) {
        oddities.push({
          type: "stolen_base",
          gamePk: feed.gamePk,
          headline: `${name} stole ${sb} bases`,
          detail: `${name} swiped ${sb} bags in a single game.`,
          value: sb,
        });
      }
    }
  }
  return oddities;
}

function detectComeback(feed: LiveFeed): Oddity[] {
  const innings = feed.liveData.linescore.innings;
  if (innings.length === 0) return [];
  const homeFinal = feed.liveData.linescore.teams?.home.runs ?? 0;
  const awayFinal = feed.liveData.linescore.teams?.away.runs ?? 0;
  const winnerIsHome = homeFinal > awayFinal;
  if (homeFinal === awayFinal) return [];

  let homeRuns = 0;
  let awayRuns = 0;
  let maxWinnerDeficit = 0;
  for (const inning of innings) {
    homeRuns += inning.home.runs ?? 0;
    awayRuns += inning.away.runs ?? 0;
    const winnerDeficit = winnerIsHome ? awayRuns - homeRuns : homeRuns - awayRuns;
    if (winnerDeficit > maxWinnerDeficit) maxWinnerDeficit = winnerDeficit;
  }

  if (maxWinnerDeficit < 3) return [];
  const winner = winnerIsHome ? feed.gameData.teams.home.name : feed.gameData.teams.away.name;
  return [
    {
      type: "comeback",
      gamePk: feed.gamePk,
      headline: `${winner} overcame a ${maxWinnerDeficit}-run deficit`,
      detail: `${winner} trailed by as many as ${maxWinnerDeficit} runs before coming back to win.`,
      value: maxWinnerDeficit,
    },
  ];
}

export function detectOddities(feed: LiveFeed): Oddity[] {
  return [
    ...detectPitchStreaks(feed),
    ...detectVelocityExtremes(feed),
    ...detectExitVelocity(feed),
    ...detectLongAtBat(feed),
    ...detectBoxscoreOddities(feed),
    ...detectComeback(feed),
  ];
}
