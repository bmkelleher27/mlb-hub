"use client";

import { useEffect, useRef, useState } from "react";
import type { GameSummary } from "@/lib/mlb/types";
import { useGameDetail } from "@/hooks/useGameDetail";
import { StatusBadge } from "./StatusBadge";
import { TeamRow } from "./TeamRow";
import { Diamond } from "./Diamond";
import { GameDetailPanel } from "./GameDetailPanel";

export function GameCard({ game }: { game: GameSummary }) {
  const isLive = game.status.abstract === "Live";
  const isFinal = game.status.abstract === "Final";
  const canExpand = isLive || isFinal;

  const [expanded, setExpanded] = useState(false);
  const { data: detail } = useGameDetail(game.gamePk, isLive);

  const [flash, setFlash] = useState<"away" | "home" | null>(null);
  const prevScores = useRef<{ away: number | null; home: number | null }>({
    away: game.away.score,
    home: game.home.score,
  });

  useEffect(() => {
    const prev = prevScores.current;
    if (game.away.score !== null && (prev.away ?? 0) < game.away.score) {
      setFlash("away");
    } else if (game.home.score !== null && (prev.home ?? 0) < game.home.score) {
      setFlash("home");
    }
    prevScores.current = { away: game.away.score, home: game.home.score };
  }, [game.away.score, game.home.score]);

  useEffect(() => {
    if (!flash) return;
    const t = setTimeout(() => setFlash(null), 1600);
    return () => clearTimeout(t);
  }, [flash]);

  const battingSide = isLive
    ? game.lineScore?.inningHalf === "Top"
      ? "away"
      : game.lineScore?.inningHalf === "Bottom"
        ? "home"
        : null
    : null;

  const showProbable = game.status.abstract === "Preview";

  return (
    <div
      className={`rounded-xl border border-border bg-surface transition-colors ${
        canExpand ? "cursor-pointer hover:border-muted/50" : ""
      }`}
      onClick={() => canExpand && setExpanded((e) => !e)}
    >
      <div className="flex items-center justify-between px-4 pt-3 text-xs text-muted">
        <span className="truncate">{game.venue}</span>
        <StatusBadge game={game} />
      </div>

      <div className="space-y-1.5 px-4 py-3">
        <TeamRow
          label="AWAY"
          team={game.away}
          batting={battingSide === "away"}
          flashed={flash === "away"}
          probablePitcher={game.probablePitchers.away}
          showProbable={showProbable}
        />
        <TeamRow
          label="HOME"
          team={game.home}
          batting={battingSide === "home"}
          flashed={flash === "home"}
          probablePitcher={game.probablePitchers.home}
          showProbable={showProbable}
        />
      </div>

      {isLive && (
        <div className="flex items-center gap-3 px-4 pb-3">
          <Diamond
            bases={detail?.bases ?? { first: false, second: false, third: false }}
            outs={detail?.count.outs ?? 0}
          />
          <p
            key={detail?.lastPlayDescription ?? "none"}
            className="ticker-in flex-1 truncate text-right text-xs text-muted"
          >
            {detail?.lastPlayDescription ?? "First pitch coming up…"}
          </p>
        </div>
      )}

      {canExpand && (
        <p className="px-4 pb-2 text-center text-[10px] text-muted/70">
          {expanded ? "▴ hide detail" : "▾ tap for detail"}
        </p>
      )}

      {expanded && <GameDetailPanel game={game} detail={detail} />}
    </div>
  );
}
