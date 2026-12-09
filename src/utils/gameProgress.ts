import { replaceEqualDeep } from "@tanstack/react-query";
import { BoxScoreData, BoxScoreGameInfo } from "../entities/BoxScoreTypes";
import GameData from "../entities/GameData";
import { gamePhase } from "./games";

/**
 * Keeping live scores from going backwards.
 *
 * The home page and Scores page read the day's scoreboard; the box score reads
 * the game summary. They come from different upstream endpoints, fetched at
 * different moments, and the scoreboard one tends to lag. On top of that, the
 * live server sends its last cached copy when a page subscribes, which can be
 * older than what the browser already shows. So every update is compared by
 * game progress (period and clock), and an older copy of a game never replaces
 * a newer one.
 */

interface StatusLike {
  name?: string;
  state?: string;
  period?: number;
  displayClock?: string;
}

/** "5:12" → 312, "45.3" → 45.3. */
const clockSeconds = (clock: string) => {
  const [m, s] = clock.includes(":") ? clock.split(":") : ["0", clock];
  return Number(m) * 60 + Number(s);
};

/** How far a game has got, as a number that only goes up; null when unknown. */
export const gameProgress = (s: StatusLike): number | null => {
  const phase = gamePhase(s);
  if (phase === "final") return Number.MAX_SAFE_INTEGER;
  if (phase === "upcoming") return 0;
  if (phase !== "live" || !s.period || s.displayClock === undefined) return null;
  const seconds = clockSeconds(s.displayClock);
  if (!Number.isFinite(seconds)) return null;
  const length = s.period <= 4 ? 720 : 300; // 12-minute quarters, 5-minute overtimes
  return s.period * 1000 + (length - seconds);
};

/** True when `next` is known to be earlier in the game than `prev`. */
export const isOlder = (next: StatusLike, prev: StatusLike) => {
  const a = gameProgress(next);
  const b = gameProgress(prev);
  return a !== null && b !== null && a < b;
};

type ScoreboardEvent = GameData["events"][number];
const eventStatus = (e: ScoreboardEvent): StatusLike => ({ ...e.status.type, period: e.status.period, displayClock: e.status.displayClock });

/** A new scoreboard, keeping any game that is further along in the old one. */
export const keepNewerGames = (prev: unknown, next: unknown): unknown => {
  const old = prev as GameData | undefined;
  const incoming = next as GameData | undefined;
  if (!old?.events || !incoming?.events) return replaceEqualDeep(prev, next);
  const byId = new Map(old.events.map((e) => [e.id, e]));
  const events = incoming.events.map((e) => {
    const was = byId.get(e.id);
    return was && isOlder(eventStatus(e), eventStatus(was)) ? was : e;
  });
  return replaceEqualDeep(prev, { ...incoming, events });
};

/** A new box score, unless it is older than the one shown. */
export const keepNewerBoxScore = (prev: unknown, next: unknown): unknown => {
  const old = (prev as BoxScoreData | undefined)?.game?.status;
  const incoming = (next as BoxScoreData | undefined)?.game?.status;
  if (old && incoming && isOlder(incoming, old)) return prev;
  return replaceEqualDeep(prev, next);
};

/**
 * The scoreboard with one game's status and score taken from its box score,
 * when the box score is further along. Returns `data` itself when nothing changes.
 */
export const withBoxScore = (data: GameData | undefined, gameId: string, game: BoxScoreGameInfo): GameData | undefined => {
  const event = data?.events?.find((e) => e.id === gameId);
  if (!data || !event || !isOlder(eventStatus(event), game.status)) return data;

  const competition = event.competitions?.[0];
  const updated: ScoreboardEvent = {
    ...event,
    status: {
      ...event.status,
      period: game.status.period,
      displayClock: game.status.displayClock,
      type: { ...event.status.type, name: game.status.name, state: game.status.state, shortDetail: game.status.shortDetail },
    },
    competitions: competition && [
      {
        ...competition,
        competitors: competition.competitors.map((c) => {
          const box = game.competitors?.find((b) => b.homeAway === c.homeAway);
          if (!box) return c;
          return {
            ...c,
            score: box.score ?? c.score,
            linescores: box.linescores.map((v) => ({ value: Number(v), displayValue: v })),
          };
        }),
      },
      ...(event.competitions ?? []).slice(1),
    ],
  };
  return { ...data, events: data.events.map((e) => (e === event ? updated : e)) };
};
