import { Injectable } from "@nestjs/common";
import { fetchScoreboard } from "../live/rapidapi.js";
import { fromEspnAbv } from "./teams.js";

export interface SlateGame {
  id: string;
  start: string; // ISO
  /** pre, in or post. */
  state: string;
  /** STATUS_SCHEDULED, STATUS_POSTPONED, ... */
  statusName: string;
  teams: string[]; // ours, away then home
}

interface Scoreboard {
  events?: {
    id: string;
    date: string;
    status?: { type?: { name?: string; state?: string } };
    competitions?: { competitors?: { homeAway?: string; team?: { abbreviation?: string } }[] }[];
  }[];
}

const FRESH_MS = 60_000;

/** A night's games from the scoreboard, cached for a minute (one upstream call per night per minute at most). */
@Injectable()
export class SlateService {
  private cache = new Map<string, { at: number; games: Promise<SlateGame[]> }>();

  /** `date` is YYYY-MM-DD (Eastern). */
  games(date: string): Promise<SlateGame[]> {
    const hit = this.cache.get(date);
    if (hit && Date.now() - hit.at < FRESH_MS) return hit.games;
    const games = fetchScoreboard(date.replace(/-/g, "")).then((raw) => parse(raw as Scoreboard));
    games.catch(() => this.cache.delete(date)); // don't keep a failure
    this.cache.set(date, { at: Date.now(), games });
    return games;
  }
}

function parse(raw: Scoreboard): SlateGame[] {
  return (raw.events ?? []).flatMap((e) => {
    const statusName = e.status?.type?.name ?? "";
    if (statusName === "STATUS_CANCELED" || statusName === "STATUS_POSTPONED") return [];
    const cs = [...(e.competitions?.[0]?.competitors ?? [])].sort((a) => (a.homeAway === "away" ? -1 : 1));
    return [{ id: e.id, start: e.date, state: e.status?.type?.state ?? "pre", statusName, teams: cs.map((c) => fromEspnAbv(c.team?.abbreviation ?? "")) }];
  });
}
