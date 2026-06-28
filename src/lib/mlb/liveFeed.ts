import type { GameDetail, LastPitch } from "./types";

const STATS_API_BASE = "https://statsapi.mlb.com/api/v1.1";

// Live detail is only polled for games that are actually in progress, so
// we can afford a tighter shared cache window than the schedule feed.
const LIVE_REVALIDATE_SECONDS = 6;

interface RawPlayer {
  id: number;
  fullName: string;
}

interface RawPlayEvent {
  isPitch?: boolean;
  details?: {
    type?: { description?: string };
    call?: { description?: string };
  };
  pitchData?: { startSpeed?: number };
}

interface RawPlay {
  about?: { isComplete?: boolean };
  result?: { description?: string };
  playEvents?: RawPlayEvent[];
}

interface RawLiveFeed {
  gameData: {
    status: { abstractGameState: string; detailedState: string };
  };
  liveData: {
    linescore: {
      balls?: number;
      strikes?: number;
      outs?: number;
      offense?: {
        batter?: RawPlayer;
        first?: RawPlayer;
        second?: RawPlayer;
        third?: RawPlayer;
      };
      defense?: {
        pitcher?: RawPlayer;
      };
    };
    plays: {
      currentPlay?: RawPlay;
      allPlays?: RawPlay[];
    };
  };
}

function extractPitches(play: RawPlay | undefined): LastPitch[] {
  if (!play?.playEvents) return [];
  return play.playEvents
    .filter((event) => event.isPitch)
    .map((event) => ({
      type: event.details?.type?.description ?? null,
      speed:
        typeof event.pitchData?.startSpeed === "number"
          ? Math.round(event.pitchData.startSpeed * 10) / 10
          : null,
      call: event.details?.call?.description ?? null,
    }));
}

export async function fetchGameDetail(gamePk: number): Promise<GameDetail> {
  const url = `${STATS_API_BASE}/game/${gamePk}/feed/live`;

  const res = await fetch(url, {
    next: { revalidate: LIVE_REVALIDATE_SECONDS },
  });

  if (!res.ok) {
    throw new Error(`MLB live feed request failed: ${res.status}`);
  }

  const raw: RawLiveFeed = await res.json();
  const linescore = raw.liveData.linescore;
  const currentPlay = raw.liveData.plays.currentPlay;
  const allPlays = raw.liveData.plays.allPlays ?? [];

  const lastCompletedPlay = [...allPlays].reverse().find((p) => p.about?.isComplete);

  let recentPitches = extractPitches(currentPlay);
  if (recentPitches.length === 0) {
    recentPitches = extractPitches(lastCompletedPlay);
  }

  const status = raw.gameData.status;

  return {
    gamePk,
    status: {
      abstract:
        status.abstractGameState === "Live" || status.abstractGameState === "Final"
          ? (status.abstractGameState as "Live" | "Final")
          : "Preview",
      detail: status.detailedState,
    },
    count: {
      balls: linescore.balls ?? 0,
      strikes: linescore.strikes ?? 0,
      outs: linescore.outs ?? 0,
    },
    bases: {
      first: Boolean(linescore.offense?.first),
      second: Boolean(linescore.offense?.second),
      third: Boolean(linescore.offense?.third),
    },
    currentBatter: linescore.offense?.batter
      ? { id: linescore.offense.batter.id, name: linescore.offense.batter.fullName }
      : null,
    currentPitcher: linescore.defense?.pitcher
      ? { id: linescore.defense.pitcher.id, name: linescore.defense.pitcher.fullName }
      : null,
    lastPlayDescription: lastCompletedPlay?.result?.description ?? null,
    recentPitches: recentPitches.slice(-6),
  };
}
