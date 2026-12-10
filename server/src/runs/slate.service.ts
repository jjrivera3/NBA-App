import { Injectable } from "@nestjs/common";
import { fetchScoreboard } from "../live/rapidapi.js";
import { easternDate } from "./dates.js";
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

const FRESH_MS = 60_000; // today: games start and finish
const FUTURE_FRESH_MS = 15 * 60_000; // a later night only changes if a game moves
const LOOK_AHEAD_DAYS = 7; // the All-Star break is the longest gap in a season

/** The night a new run is for: its date, its games and when lineups lock. */
export interface Slate {
  date: string; // YYYY-MM-DD, Eastern
  lockAt: string; // ISO: the first tip-off still to come
  games: SlateGame[]; // the night's games still to tip off
}

/** YYYY-MM-DD plus `days`. */
export const addDays = (date: string, days: number) => {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

/** A night's games from the scoreboard, cached for a minute (one upstream call per night per minute at most). */
@Injectable()
export class SlateService {
  private cache = new Map<string, { at: number; games: Promise<SlateGame[]> }>();

  /** `date` is YYYY-MM-DD (Eastern). */
  games(date: string): Promise<SlateGame[]> {
    const hit = this.cache.get(date);
    if (hit && Date.now() - hit.at < (date > easternDate() ? FUTURE_FRESH_MS : FRESH_MS)) return hit.games;
    const games = fetchScoreboard(date.replace(/-/g, "")).then((raw) => parse(raw as Scoreboard));
    games.catch(() => this.cache.delete(date)); // don't keep a failure
    this.cache.set(date, { at: Date.now(), games });
    return games;
  }

  /**
   * The next night with games still to tip off: tonight if any game hasn't
   * started, else the next day with games. Null when there's none in a week.
   */
  async next(from = easternDate()): Promise<Slate | null> {
    for (let i = 0; i <= LOOK_AHEAD_DAYS; i++) {
      const night = await this.night(addDays(from, i));
      if (night) return night;
    }
    return null;
  }

  /**
   * The nights a new run can be for: tonight and tomorrow, those with games
   * still to tip off. (Not further: injuries and rest days are announced the day
   * of the game.) When neither has games, the next night that does.
   */
  async nights(from = easternDate()): Promise<Slate[]> {
    const both = (await Promise.all([this.night(from), this.night(addDays(from, 1))])).filter((n): n is Slate => n !== null);
    if (both.length) return both;
    const next = await this.next(addDays(from, 2));
    return next ? [next] : [];
  }

  /** One night's games still to tip off, or null if none. */
  private async night(date: string): Promise<Slate | null> {
    const upcoming = (await this.games(date)).filter((g) => g.state === "pre" && Date.parse(g.start) > Date.now());
    if (!upcoming.length) return null;
    return { date, games: upcoming, lockAt: new Date(Math.min(...upcoming.map((g) => Date.parse(g.start)))).toISOString() };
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
