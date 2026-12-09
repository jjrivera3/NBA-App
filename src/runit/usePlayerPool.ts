import { useMemo } from "react";
import use2KBoard, { SORTS, SortKey } from "../hooks/use2KBoard";
import usePlayerSearch from "../hooks/usePlayerSearch";
import Player from "../entities/Player";
import useHomeGames, { HomeGame } from "../hooks/useHomeGames";
import { fromTank01Abv } from "../utils/teams";
import { eligibleFor } from "./lineup";
import { RunPlayer } from "./types";

/** Tonight's game for a team, as the picker shows it. */
export interface PoolGame {
  id: string;
  label: string; // "vs DAL · 8:30 PM", "@ PHX · 10:00 PM"
  start: Date;
  phase: HomeGame["phase"];
}

/** Season averages per game, in Run It's categories. */
export interface SeasonAvg {
  gp: number;
  min: number;
  pts: number;
  reb: number;
  ast: number;
  stl: number;
  blk: number;
  fg3m: number;
  fgPct: number;
  tov: number;
}

export interface PoolPlayer extends RunPlayer {
  game: PoolGame | null;
  /** tank01's id, for his game log. */
  playerID?: string;
  path: string;
  avg: SeasonAvg | null;
  /** 2K overall and the rating groups, as the 2K rankings page shows them. */
  ratings: { short: string; label: string; value: number }[];
}

const num = (v?: string | null) => (v == null || v === "" ? 0 : Number(v) || 0);

function seasonAvg(p: Player | undefined): SeasonAvg | null {
  const s = p?.stats;
  if (!s || !num(s.gamesPlayed)) return null;
  return {
    gp: num(s.gamesPlayed), min: num(s.mins), pts: num(s.pts), reb: num(s.reb), ast: num(s.ast), stl: num(s.stl),
    blk: num(s.blk), fg3m: num(s.tptfgm), fgPct: num(s.fgp), tov: num(s.TOV),
  };
}

// ESPN's scoreboard spells two more teams differently from tank01.
const fromEspnAbv = (abv: string) => ({ UTAH: "UTA", WSH: "WAS" })[abv.toUpperCase()] ?? fromTank01Abv(abv);

const time = (d: Date) => d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

/**
 * Every player with a 2K rating on a current roster, best first, with the game his
 * team plays tonight (null if none). Also the first tip-off, when lineups lock.
 */
export default function usePlayerPool() {
  const board = use2KBoard();
  const { todays, isLoading: gamesLoading } = useHomeGames();
  const { players: rostered } = usePlayerSearch(); // same cached request as the board

  return useMemo(() => {
    const games = new Map<string, PoolGame>();
    for (const g of todays) {
      const away = fromEspnAbv(g.away.abv), home = fromEspnAbv(g.home.abv);
      games.set(away, { id: g.id, label: `@ ${home} · ${time(g.start)}`, start: g.start, phase: g.phase });
      games.set(home, { id: g.id, label: `vs ${away} · ${time(g.start)}`, start: g.start, phase: g.phase });
    }
    const byEspn = new Map(rostered.map((p) => [String(p.espnID), p]));
    const players: PoolPlayer[] = board
      .map((p) => ({
        key: p.key,
        name: p.name,
        team: p.team,
        espnID: p.espnID,
        pos: p.pos,
        eligible: eligibleFor(p.pos),
        ovr: p.values.ovr,
        game: games.get(p.team) ?? null,
        playerID: byEspn.get(String(p.espnID))?.playerID,
        path: p.path,
        avg: seasonAvg(byEspn.get(String(p.espnID))),
        ratings: SORTS.filter((x) => x.key !== "ovr").map((x) => ({ short: x.short, label: x.label, value: Math.round(p.values[x.key as SortKey]) })),
      }))
      .sort((a, b) => b.ovr - a.ovr || a.name.localeCompare(b.name));
    const firstTip = todays.filter((g) => g.phase === "upcoming").reduce<Date | null>((d, g) => (!d || g.start < d ? g.start : d), null);
    return { players, firstTip, loading: board.length === 0 || gamesLoading, gamesTonight: todays.length };
  }, [board, todays, gamesLoading, rostered]);
}
