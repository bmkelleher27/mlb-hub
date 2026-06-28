// Typed subset of the statsapi.mlb.com response shapes that this app actually
// uses. The real payloads have far more fields; we only model what we read.

export interface TeamRef {
  id: number;
  name: string;
  abbreviation?: string;
}

export interface PersonRef {
  id: number;
  fullName: string;
}

export type GameAbstractState = "Preview" | "Live" | "Final";

export interface GameStatus {
  abstractGameState: GameAbstractState;
  detailedState: string;
  statusCode: string;
  startTimeTBD: boolean;
}

export interface ScheduleTeamSide {
  score?: number;
  isWinner?: boolean;
  team: TeamRef;
  probablePitcher?: PersonRef;
}

export interface LinescoreInning {
  num: number;
  ordinalNum: string;
  home: { runs?: number; hits?: number; errors?: number };
  away: { runs?: number; hits?: number; errors?: number };
}

export interface BaseOccupant {
  id: number;
  fullName: string;
}

export interface OffenseState {
  batter?: PersonRef;
  onDeck?: PersonRef;
  inHole?: PersonRef;
  pitcher?: PersonRef;
  first?: BaseOccupant;
  second?: BaseOccupant;
  third?: BaseOccupant;
}

export interface DefenseState {
  pitcher?: PersonRef;
  batter?: PersonRef;
}

export interface Linescore {
  currentInning?: number;
  currentInningOrdinal?: string;
  inningState?: string;
  isTopInning?: boolean;
  scheduledInnings?: number;
  innings: LinescoreInning[];
  balls?: number;
  strikes?: number;
  outs?: number;
  offense?: OffenseState;
  defense?: DefenseState;
  teams?: {
    home: { runs?: number; hits?: number; errors?: number };
    away: { runs?: number; hits?: number; errors?: number };
  };
}

export interface ScheduleGame {
  gamePk: number;
  gameDate: string;
  officialDate: string;
  status: GameStatus;
  teams: { home: ScheduleTeamSide; away: ScheduleTeamSide };
  venue?: { id: number; name: string };
  linescore?: Linescore;
  doubleHeader?: string;
  gameNumber?: number;
}

export interface ScheduleResponse {
  dates: { date: string; games: ScheduleGame[] }[];
}

export interface FullTeam extends TeamRef {
  abbreviation: string;
  teamName: string;
  locationName: string;
}

export interface TeamsResponse {
  teams: FullTeam[];
}

export interface Person {
  id: number;
  fullName: string;
  primaryPosition?: { code: string; abbreviation: string };
  pitchHand?: { code: "L" | "R"; description: string };
  batSide?: { code: "L" | "R" | "S"; description: string };
}

export interface PeopleResponse {
  people: Person[];
}

// ---- Live feed (GUMBO) ----

export interface PitchTypeDetail {
  code: string;
  description: string;
}

export interface PlayEventDetails {
  call?: { code: string; description: string };
  description?: string;
  isInPlay?: boolean;
  isStrike?: boolean;
  isBall?: boolean;
  type?: PitchTypeDetail;
}

export interface PitchData {
  startSpeed?: number;
  endSpeed?: number;
  zone?: number;
  breaks?: { spinRate?: number; breakLength?: number; breakAngle?: number };
}

export interface HitData {
  launchSpeed?: number;
  launchAngle?: number;
  totalDistance?: number;
  trajectory?: string;
  hardness?: string;
}

export interface PlayEvent {
  isPitch: boolean;
  pitchNumber?: number;
  details: PlayEventDetails;
  pitchData?: PitchData;
  hitData?: HitData;
  count?: { balls: number; strikes: number; outs: number };
}

export interface PlayResult {
  type: string;
  event?: string;
  eventType?: string;
  description: string;
  rbi?: number;
  awayScore?: number;
  homeScore?: number;
  isOut?: boolean;
}

export interface PlayAbout {
  atBatIndex: number;
  halfInning: "top" | "bottom";
  isTopInning: boolean;
  inning: number;
  isScoringPlay?: boolean;
  isComplete?: boolean;
}

export interface PlayMatchup {
  batter: PersonRef;
  batSide?: { code: string };
  pitcher: PersonRef;
  pitchHand?: { code: string };
}

export interface Play {
  result: PlayResult;
  about: PlayAbout;
  matchup: PlayMatchup;
  playEvents: PlayEvent[];
  atBatIndex: number;
  playEndTime?: string;
}

export interface BoxscorePlayerStatLine {
  batting?: Record<string, number | string>;
  pitching?: Record<string, number | string>;
  fielding?: Record<string, number | string>;
}

export interface BoxscorePlayer {
  person: PersonRef;
  jerseyNumber?: string;
  position?: { code: string; abbreviation: string };
  stats: BoxscorePlayerStatLine;
  battingOrder?: string;
}

export interface BoxscoreTeam {
  team: TeamRef;
  players: Record<string, BoxscorePlayer>;
  batters: number[];
  pitchers: number[];
  battingOrder: number[];
}

export interface TopPerformer {
  player: {
    person: PersonRef;
    parentTeamId: number;
    position?: { abbreviation: string };
    stats: { batting?: { summary?: string }; pitching?: { summary?: string } };
  };
}

export interface Boxscore {
  teams: { home: BoxscoreTeam; away: BoxscoreTeam };
  topPerformers?: TopPerformer[];
}

export interface GameData {
  game: { pk: number; type: string };
  datetime?: { dateTime: string };
  status: GameStatus;
  teams: { home: TeamRef & { abbreviation: string }; away: TeamRef & { abbreviation: string } };
  venue?: { id: number; name: string };
  probablePitchers?: { home?: PersonRef; away?: PersonRef };
}

export interface LiveFeed {
  gamePk: number;
  gameData: GameData;
  liveData: {
    plays: { allPlays: Play[]; scoringPlays: number[] };
    linescore: Linescore;
    boxscore: Boxscore;
  };
}

// ---- Player stats endpoint ----

export interface StatSplit {
  season?: string;
  stat: Record<string, number | string>;
  team?: TeamRef;
  opponent?: TeamRef;
  pitcher?: PersonRef;
  player?: PersonRef;
  sitCode?: string;
}

export interface StatsResponse {
  stats: { type: { displayName: string }; group: { displayName: string }; splits: StatSplit[] }[];
}
