import Database from "better-sqlite3";
import path from "node:path";
import type { Oddity } from "@/lib/oddities/detect";

declare global {
  var __mlbHubDb: Database.Database | undefined;
}

function init(): Database.Database {
  const db = new Database(path.join(process.cwd(), "data", "mlb-hub.sqlite"));
  db.pragma("journal_mode = WAL");
  db.exec(`
    CREATE TABLE IF NOT EXISTS completed_games (
      date TEXT NOT NULL,
      game_pk INTEGER PRIMARY KEY,
      away_team_id INTEGER NOT NULL,
      home_team_id INTEGER NOT NULL,
      away_abbr TEXT NOT NULL,
      home_abbr TEXT NOT NULL,
      away_score INTEGER NOT NULL,
      home_score INTEGER NOT NULL,
      computed_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS oddities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      game_pk INTEGER NOT NULL,
      type TEXT NOT NULL,
      headline TEXT NOT NULL,
      detail TEXT NOT NULL,
      value REAL NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_oddities_date ON oddities(date);
  `);
  return db;
}

function getDb(): Database.Database {
  if (!global.__mlbHubDb) {
    global.__mlbHubDb = init();
  }
  return global.__mlbHubDb;
}

export function isGameComputed(gamePk: number): boolean {
  const row = getDb().prepare("SELECT 1 FROM completed_games WHERE game_pk = ?").get(gamePk);
  return !!row;
}

export interface GameSide {
  teamId: number;
  abbr: string;
  score: number;
}

export function storeGameOddities(date: string, gamePk: number, away: GameSide, home: GameSide, oddities: Oddity[]): void {
  const db = getDb();
  const insertGame = db.prepare(
    "INSERT OR REPLACE INTO completed_games (date, game_pk, away_team_id, home_team_id, away_abbr, home_abbr, away_score, home_score, computed_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
  );
  const insertOddity = db.prepare(
    "INSERT INTO oddities (date, game_pk, type, headline, detail, value) VALUES (?, ?, ?, ?, ?, ?)",
  );
  const tx = db.transaction(() => {
    insertGame.run(date, gamePk, away.teamId, home.teamId, away.abbr, home.abbr, away.score, home.score, new Date().toISOString());
    for (const o of oddities) {
      insertOddity.run(date, gamePk, o.type, o.headline, o.detail, o.value);
    }
  });
  tx();
}

export interface StoredOddity {
  game_pk: number;
  type: string;
  headline: string;
  detail: string;
  value: number;
}

export interface StoredGame {
  game_pk: number;
  away_team_id: number;
  home_team_id: number;
  away_abbr: string;
  home_abbr: string;
  away_score: number;
  home_score: number;
}

export function getOdditiesForDate(date: string): StoredOddity[] {
  return getDb().prepare("SELECT game_pk, type, headline, detail, value FROM oddities WHERE date = ? ORDER BY value DESC").all(date) as StoredOddity[];
}

export function getCompletedGamesForDate(date: string): StoredGame[] {
  return getDb()
    .prepare(
      "SELECT game_pk, away_team_id, home_team_id, away_abbr, home_abbr, away_score, home_score FROM completed_games WHERE date = ?",
    )
    .all(date) as StoredGame[];
}
