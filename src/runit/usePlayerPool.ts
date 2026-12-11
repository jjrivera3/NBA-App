import { useMemo } from "react";
import use2KBoard, { SORTS, SortKey } from "../hooks/use2KBoard";
import usePlayerSearch from "../hooks/usePlayerSearch";
import Player from "../entities/Player";
import { eligibleFor } from "./lineup";
import { RunPlayer } from "./types";
import type { SlateGame } from "./useSlate";
import useInjuries from "./useInjuries";

/** A team's game on the run's night, as the picker shows it. */
export interface PoolGame {
  id: string;
  label: string; // "vs DAL · 8:30 PM", "@ PHX · 10:00 PM"
  start: Date;
  /** Can still be picked: the game hasn't tipped off. */
  upcoming: boolean;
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
  /** On the injury report (tank01's roster data), or null. */
  injury: PoolInjury | null;
}

export interface PoolInjury {
  out: boolean; // "Out"; otherwise day-to-day
  note?: string; // "Dec 2: LaVine (knee) remains sidelined…"
  returns?: string; // expected return, YYYYMMDD
}

function injuryOf(p: Player | undefined): PoolInjury | null {
  const i = p?.injury as { designation?: string; description?: string; injReturnDate?: string } | undefined;
  if (!i?.designation) return null;
  return { out: /out/i.test(i.designation), note: i.description || undefined, returns: i.injReturnDate || undefined };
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

const time = (d: Date) => d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

/**
 * Every player with a 2K rating on a current roster, best first, with his team's
 * game on the run's night (null if none). `slate`: that night's games, from the
 * server (useSlate); undefined while loading.
 */
export default function usePlayerPool(slate: SlateGame[] | undefined) {
  const board = use2KBoard();
  const { players: rostered } = usePlayerSearch(); // same cached request as the board
  const injuries = useInjuries(); // ESPN's report; the roster data's injury field until it loads

  return useMemo(() => {
    const games = new Map<string, PoolGame>();
    for (const g of slate ?? []) {
      const [away, home] = g.teams;
      const start = new Date(g.start);
      const upcoming = g.state === "pre" && start.getTime() > Date.now();
      games.set(away, { id: g.id, label: `@ ${home} · ${time(start)}`, start, upcoming });
      games.set(home, { id: g.id, label: `vs ${away} · ${time(start)}`, start, upcoming });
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
        injury: injuries ? (injuries.get(String(p.espnID)) ?? null) : injuryOf(byEspn.get(String(p.espnID))),
        ratings: SORTS.filter((x) => x.key !== "ovr").map((x) => ({ short: x.short, label: x.label, value: Math.round(p.values[x.key as SortKey]) })),
      }))
      .sort((a, b) => b.ovr - a.ovr || a.name.localeCompare(b.name));
    return { players, loading: board.length === 0 || !slate };
  }, [board, slate, rostered, injuries]);
}
