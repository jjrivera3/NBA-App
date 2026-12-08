import Player from "../entities/Player";
import Ratings from "../entities/Ratings";
import { GROUP_NAMES, groupAverage } from "./compare";

/** One team from getNBATeams (with rosters and per-player averages). */
export interface TeamRow {
  teamID: string;
  teamAbv: string; // tank01 spelling ("GS")
  teamCity: string;
  teamName: string;
  conferenceAbv: string;
  wins: string | number;
  loss: string | number;
  ppg?: string;
  oppg?: string;
  currentStreak?: { length?: string | number; result?: string };
  Roster?: Record<string, Player>;
}

/** One game from getNBATeamSchedule. */
export interface ScheduleGame {
  gameID: string;
  away: string;
  home: string;
  gameStatus?: string;
  gameTime_epoch?: string;
  seasonType?: string;
  homeResult?: string;
  awayResult?: string;
  homePts?: string;
  awayPts?: string;
}

const num = (v: unknown) => Number(v) || 0;

/** Win share of a "W-L" pair, for comparing records. */
export const winPct = (w: number, l: number) => w / Math.max(w + l, 1);

export const gamesPlayed = (t: TeamRow) => num(t.wins) + num(t.loss);

export type TeamStatKey = "ppg" | "oppg" | "diff" | "reb" | "ast" | "stl" | "blk" | "tov" | "fgp" | "tpp" | "ftp";

export const TEAM_STAT_ROWS: { key: TeamStatKey; label: string; lowerIsBetter?: boolean; ranked?: boolean; signed?: boolean }[] = [
  { key: "ppg", label: "Points", ranked: true },
  { key: "oppg", label: "Allowed", lowerIsBetter: true, ranked: true },
  { key: "diff", label: "Point diff", ranked: true, signed: true },
  { key: "reb", label: "Rebounds" },
  { key: "ast", label: "Assists" },
  { key: "stl", label: "Steals" },
  { key: "blk", label: "Blocks" },
  { key: "tov", label: "Turnovers", lowerIsBetter: true },
  { key: "fgp", label: "FG%" },
  { key: "tpp", label: "3P%" },
  { key: "ftp", label: "FT%" },
];

/**
 * Per-game team numbers. Points come from the team row; the rest are added up
 * from the players' season averages (average × games), as on the Team Stats tab.
 */
export const teamStats = (t: TeamRow): Record<TeamStatKey, number | null> => {
  const players = Object.values(t.Roster ?? {}).filter((p) => p.stats);
  const games = gamesPlayed(t);
  const sum = (k: keyof Player["stats"]) => players.reduce((s, p) => s + num(p.stats?.[k]) * num(p.stats?.gamesPlayed), 0);
  const per = (k: keyof Player["stats"]) => (games && players.length ? sum(k) / games : null);
  const pct = (made: keyof Player["stats"], att: keyof Player["stats"]) => (sum(att) ? (sum(made) / sum(att)) * 100 : null);
  const ppg = t.ppg ? num(t.ppg) : null;
  const oppg = t.oppg ? num(t.oppg) : null;
  return {
    ppg,
    oppg,
    diff: ppg !== null && oppg !== null ? ppg - oppg : null,
    reb: per("reb"),
    ast: per("ast"),
    stl: per("stl"),
    blk: per("blk"),
    tov: per("TOV"),
    fgp: pct("fgm", "fga"),
    tpp: pct("tptfgm", "tptfga"),
    ftp: pct("ftm", "fta"),
  };
};

/** Points for, against or the differential, straight from the team row. */
export const scoringStat = (t: TeamRow, key: "ppg" | "oppg" | "diff") => {
  if (!t.ppg || !t.oppg) return null;
  return key === "ppg" ? num(t.ppg) : key === "oppg" ? num(t.oppg) : num(t.ppg) - num(t.oppg);
};

/** 1-based NBA rank of `team` on a per-team score, best first. */
export const leagueRank = (teams: TeamRow[], team: TeamRow, score: (t: TeamRow) => number | null) => {
  const mine = score(team);
  if (mine === null || teams.length < 2) return null;
  return teams.filter((t) => (score(t) ?? -Infinity) > mine).length + 1;
};

/** 1-based place in its conference by win share. */
export const conferenceRank = (teams: TeamRow[], team: TeamRow) =>
  teams
    .filter((t) => t.conferenceAbv === team.conferenceAbv)
    .sort((a, b) => winPct(num(b.wins), num(b.loss)) - winPct(num(a.wins), num(a.loss)))
    .findIndex((t) => t.teamID === team.teamID) + 1;

/** How many of a roster's best-rated players make up the team's 2K rating. */
export const TOP_N = 8;

export interface TeamRating {
  overall: number | null; // average overall of the top TOP_N
  groups: number[]; // GROUP_NAMES order, averaged over the same players
  top: { name: string; overall: number; player: Player }[];
}

/** The team's 2K side: its best-rated players and their averages. */
export const teamRating = (players: (Player & { rating?: Ratings | null })[]): TeamRating => {
  const rated = players
    .filter((p): p is Player & { rating: Ratings } => !!p.rating)
    .sort((a, b) => b.rating.overallAttribute - a.rating.overallAttribute)
    .slice(0, TOP_N);
  if (!rated.length) return { overall: null, groups: [], top: [] };
  const avg = (f: (r: Ratings) => number) => rated.reduce((s, p) => s + f(p.rating), 0) / rated.length;
  return {
    overall: Math.round(avg((r) => r.overallAttribute) * 10) / 10,
    groups: GROUP_NAMES.map((g) => Math.round(avg((r) => groupAverage(r, g)))),
    top: rated.map((p) => ({ name: p.espnName, overall: p.rating.overallAttribute, player: p })),
  };
};

export interface Form {
  home: [number, number];
  road: [number, number];
  last10: [number, number] | null;
}

const regular = (g: ScheduleGame) => !g.seasonType || g.seasonType === "Regular Season";
const done = (g: ScheduleGame) => g.gameStatus === "Completed";
const result = (g: ScheduleGame, abv: string) => (g.home === abv ? g.homeResult : g.awayResult);

/** Home, road and last-10 records from a team's schedule. */
export const scheduleForm = (games: ScheduleGame[], abv: string): Form => {
  const played = games.filter((g) => regular(g) && done(g));
  const record = (list: ScheduleGame[]): [number, number] => [
    list.filter((g) => result(g, abv) === "W").length,
    list.filter((g) => result(g, abv) === "L").length,
  ];
  return {
    home: record(played.filter((g) => g.home === abv)),
    road: record(played.filter((g) => g.away === abv)),
    last10: played.length >= 10 ? record(played.slice(-10)) : null,
  };
};

export interface Meeting {
  id: string;
  date: Date;
  done: boolean;
  /** From team A's side: its points, the other team's, and whether A won. */
  ptsA?: number;
  ptsB?: number;
  wonA?: boolean;
  homeA: boolean;
}

/** This season's games between A and B, from A's schedule (both tank01 spellings). */
export const meetings = (gamesA: ScheduleGame[], a: string, b: string): Meeting[] =>
  gamesA
    .filter((g) => regular(g) && ((g.home === a && g.away === b) || (g.home === b && g.away === a)))
    .map((g) => {
      const homeA = g.home === a;
      const finished = done(g);
      return {
        id: g.gameID,
        date: new Date(num(g.gameTime_epoch) * 1000),
        done: finished,
        ptsA: finished ? num(homeA ? g.homePts : g.awayPts) : undefined,
        ptsB: finished ? num(homeA ? g.awayPts : g.homePts) : undefined,
        wonA: finished ? result(g, a) === "W" : undefined,
        homeA,
      };
    });
