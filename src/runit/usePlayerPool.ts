import { useMemo } from "react";
import use2KBoard from "../hooks/use2KBoard";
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

export interface PoolPlayer extends RunPlayer {
  game: PoolGame | null;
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

  return useMemo(() => {
    const games = new Map<string, PoolGame>();
    for (const g of todays) {
      const away = fromEspnAbv(g.away.abv), home = fromEspnAbv(g.home.abv);
      games.set(away, { id: g.id, label: `@ ${home} · ${time(g.start)}`, start: g.start, phase: g.phase });
      games.set(home, { id: g.id, label: `vs ${away} · ${time(g.start)}`, start: g.start, phase: g.phase });
    }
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
      }))
      .sort((a, b) => b.ovr - a.ovr || a.name.localeCompare(b.name));
    const firstTip = todays.filter((g) => g.phase === "upcoming").reduce<Date | null>((d, g) => (!d || g.start < d ? g.start : d), null);
    return { players, firstTip, loading: board.length === 0 || gamesLoading, gamesTonight: todays.length };
  }, [board, todays, gamesLoading]);
}
