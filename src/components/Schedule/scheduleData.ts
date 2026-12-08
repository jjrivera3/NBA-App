import { fromTank01Abv, nickname, teamsByAbv } from "../../utils/teams";

/** One game from tank01's getNBATeamSchedule. */
export interface TankGame {
  gameID: string;
  away: string;
  home: string;
  gameStatus?: string;
  gameTime_epoch?: string;
  homePts?: string;
  awayPts?: string;
  isTournamentGame?: string;
  seasonType?: string;
}

/** The bit of ESPN's team schedule used to find each game's box score. */
export interface EspnEvent {
  id: string;
  date: string; // ISO, UTC
}

export interface ScheduleGame {
  id: string;
  start: Date;
  /** "2026-12" — the local calendar month, for the month tabs. */
  month: string;
  opponent: string; // our abbreviation, e.g. "DEN"
  opponentName: string; // "Nuggets"
  home: boolean;
  cup: boolean;
  done: boolean;
  result?: "W" | "L";
  us?: number;
  them?: number;
  /** Record after this game, e.g. "12-10". */
  after?: string;
  boxScoreId?: string;
}

const monthKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

/**
 * Our team's games in order, with results, the running record, and the ESPN
 * event id (matched by tip-off time) that box score pages are keyed by.
 */
export const buildSchedule = (games: TankGame[], tankAbv: string, events: EspnEvent[] = []): ScheduleGame[] => {
  const times = events.map((e) => ({ id: e.id, t: Date.parse(e.date) }));
  let w = 0;
  let l = 0;
  return games
    .filter((g) => !g.seasonType || g.seasonType === "Regular Season")
    .map((g) => ({ g, t: Number(g.gameTime_epoch) * 1000 }))
    .filter(({ t }) => t > 0)
    .sort((a, b) => a.t - b.t)
    .map(({ g, t }) => {
      const home = g.home === tankAbv;
      const opponent = fromTank01Abv(home ? g.away : g.home);
      const start = new Date(t);
      const us = Number(home ? g.homePts : g.awayPts);
      const them = Number(home ? g.awayPts : g.homePts);
      const done = g.gameStatus === "Completed" && !Number.isNaN(us) && !Number.isNaN(them);
      const game: ScheduleGame = {
        id: g.gameID,
        start,
        month: monthKey(start),
        opponent,
        opponentName: nickname(teamsByAbv.get(opponent)?.name ?? opponent),
        home,
        cup: g.isTournamentGame === "True",
        done,
      };
      if (done) {
        game.result = us > them ? "W" : "L";
        if (game.result === "W") w++;
        else l++;
        game.us = us;
        game.them = them;
        game.after = `${w}-${l}`;
        // ESPN and tank01 agree on tip-off to the minute; allow for small drift.
        game.boxScoreId = times.find((e) => Math.abs(e.t - t) < 12 * 3600 * 1000)?.id;
      }
      return game;
    });
};

export const record = (games: ScheduleGame[]) =>
  `${games.filter((g) => g.result === "W").length}-${games.filter((g) => g.result === "L").length}`;

/** "W3" / "L1" from the latest results, or null before the first game. */
export const streak = (played: ScheduleGame[]) => {
  const last = played[played.length - 1];
  if (!last?.result) return null;
  let n = 0;
  for (let i = played.length - 1; i >= 0 && played[i].result === last.result; i--) n++;
  return { result: last.result, length: n, last };
};

const monthFmt = new Intl.DateTimeFormat("en-US", { month: "short" });
const longMonthFmt = new Intl.DateTimeFormat("en-US", { month: "long" });

/** The months the season spans, each with its label and record or game count. */
export const monthTabs = (games: ScheduleGame[]) => {
  const keys = [...new Set(games.map((g) => g.month))];
  return keys.map((key) => {
    const inMonth = games.filter((g) => g.month === key);
    const played = inMonth.filter((g) => g.done);
    return {
      key,
      label: monthFmt.format(inMonth[0].start),
      longLabel: longMonthFmt.format(inMonth[0].start),
      sub: played.length ? record(played) : `${inMonth.length} games`,
    };
  });
};
