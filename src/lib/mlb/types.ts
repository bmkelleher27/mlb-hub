// Shaped types returned by our own API routes. These are deliberately
// narrower than the raw MLB Stats API payloads — anything we don't want
// surfaced (team records, standings, etc.) is dropped during shaping
// rather than just hidden in the UI.

export type GameAbstractState = "Preview" | "Live" | "Final";

export interface TeamSummary {
  id: number;
  name: string;
  abbreviation: string;
  score: number | null;
}

export interface ProbablePitcher {
  id: number;
  name: string;
}

export interface InningLine {
  num: number;
  away: number | null;
  home: number | null;
}

export interface TeamLineTotals {
  runs: number | null;
  hits: number | null;
  errors: number | null;
}

export interface LineScoreSummary {
  currentInning: number;
  inningHalf: "Top" | "Bottom" | null;
  innings: InningLine[];
  totals: { away: TeamLineTotals; home: TeamLineTotals };
}

export interface GameSummary {
  gamePk: number;
  gameDate: string; // ISO timestamp
  venue: string;
  status: {
    abstract: GameAbstractState;
    detail: string;
  };
  away: TeamSummary;
  home: TeamSummary;
  probablePitchers: {
    away: ProbablePitcher | null;
    home: ProbablePitcher | null;
  };
  lineScore: LineScoreSummary | null;
}

export interface ScheduleResponse {
  date: string;
  games: GameSummary[];
}

export interface LastPitch {
  type: string | null;
  speed: number | null;
  call: string | null;
}

export interface BaseState {
  first: boolean;
  second: boolean;
  third: boolean;
}

export interface CurrentPlayer {
  id: number;
  name: string;
}

export interface GameDetail {
  gamePk: number;
  status: {
    abstract: GameAbstractState;
    detail: string;
  };
  count: {
    balls: number;
    strikes: number;
    outs: number;
  };
  bases: BaseState;
  currentBatter: CurrentPlayer | null;
  currentPitcher: CurrentPlayer | null;
  lastPlayDescription: string | null;
  recentPitches: LastPitch[];
}
