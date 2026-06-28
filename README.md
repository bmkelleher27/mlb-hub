# MLB Hub

A go-to source for "today in baseball" — live scores, game state, and (soon)
matchup analytics and an end-of-day oddities recap, pulled directly from the
MLB Stats API.

## What's here (Phase 1)

- **Landing page** showing every game scheduled for a day, grouped as a grid
  of cards. Each card shows three-letter team abbreviations, a clear
  `AWAY`/`HOME` label, venue, status (Preview / Live with inning / Final),
  and score.
- **Live updates while games are in progress**: a base/out diamond, an
  "at bat" ticker line with the last play description, and a flash animation
  when a score changes. No win/loss records or standings appear anywhere in
  the UI or in the API responses — that data is stripped out at the data-shaping
  layer (`src/lib/mlb/schedule.ts`), not just hidden in the UI, so it can't leak.
- **Drill-in detail** on tap/click: live games show the count, current
  pitcher/batter, and recent pitch types/speeds; final games show the full
  inning-by-inning line score (R/H/E).
- **Day navigation** (Prev/Next/jump-to-today), computed in `America/New_York`
  time since that's the timezone MLB's schedule day actually runs on.

### Architecture

- `src/lib/mlb/types.ts` — shared types. Deliberately has no win/loss/record
  fields anywhere.
- `src/lib/mlb/schedule.ts` — fetches `statsapi.mlb.com/api/v1/schedule`
  (hydrated with team/linescore/probablePitcher) and shapes it into
  `ScheduleResponse`, stripping anything record-related.
- `src/lib/mlb/liveFeed.ts` — fetches the per-game live feed
  (`/api/v1.1/game/{gamePk}/feed/live`) and shapes count/bases/current
  batter & pitcher/recent pitches/last play into `GameDetail`.
- `src/app/api/schedule`, `src/app/api/game/[gamePk]` — Next.js route handlers
  that proxy the two functions above. They use `next: { revalidate }` so the
  server itself dedupes concurrent visitor polling into one upstream MLB call
  per cache window (15s for schedule, 6s for live detail), rather than one
  call per visitor.
- `src/components/scoreboard/*` — the card grid, team rows, base/out diamond,
  status badge, and the expandable detail panel.
- Client polling uses SWR with an adaptive interval: 15s while any game is
  live, 60s otherwise for the schedule; live-game detail polls every ~10s and
  only for games currently `Live`. This keeps request volume proportional to
  how much is actually happening.

### Decisions made without a sign-off (flag if you want it different)

The original request asked me to "work with me" on UI direction, but the
interactive question tool wasn't available in this run, so I picked
reasonable defaults myself instead of blocking. Easy to revisit:

- **UI direction**: a dark, stat-board-style card grid (one card per game)
  rather than e.g. a single ticker tape or a per-division layout. Each card
  expands in place for detail instead of navigating to a separate page.
- **Live indicator**: a base/out diamond + last-play ticker text, rather than
  e.g. a full pitch-by-pitch log inline on the card.
- **Color palette**: dark background with yellow/red/blue/green accents for
  bases, outs/strikes, balls, and contact, respectively — chosen for
  scoreboard-like legibility, not a specific brand.
- **Polling tiers**: 15s/60s for schedule, ~10s for live game detail — a
  guess at a reasonable balance between "feels live" and not hammering the
  upstream API. Easy to tune.

## Roadmap

- **Phase 2 — Matchup analytics**: non-obvious player/team mismatches, e.g.
  platoon splits and head-to-head batter/pitcher history. Plan is to start
  with the official MLB Stats API's splits/`vsPlayer` endpoints (no extra
  infra) before reaching for Baseball Savant/Statcast data.
  - Status: not started.
- **Phase 3 — End-of-day oddities recap**: a generated summary of unusual
  things that happened across the day's completed games (e.g. a pitcher
  throwing many of the same pitch type in a row, a big comeback, an
  immaculate inning). The live feed's `playEvents[].details.type.description`
  data has the pitch-by-pitch detail needed to detect these heuristically.
  - Status: not started.

## Development

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint
npm run build
```

Data source: the public (undocumented) MLB Stats API at `statsapi.mlb.com`.
No API key required.
