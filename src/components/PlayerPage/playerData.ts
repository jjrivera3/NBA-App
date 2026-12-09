import { PlayerGame } from "../../hooks/usePlayerGameLog";

export interface TeamGame {
  gameID: string;
  gameDate: string; // "20261207"
  gameStatus?: string;
  home: string;
  away: string;
  homePts?: string;
  awayPts?: string;
  homeResult?: string;
  awayResult?: string;
}

export interface GameRow {
  gameID: string;
  date: Date;
  opponent: string; // tank01 abbreviation
  home: boolean;
  result?: "W" | "L";
  score?: string; // "120-119", ours first
  mins: string;
  pts: number;
  reb: string;
  ast: string;
  stl: string;
  blk: string;
  to: string;
  fg: string;
  tp: string;
  ft: string;
  plusMinus: string;
}

const dateOf = (yyyymmdd: string) =>
  new Date(Number(yyyymmdd.slice(0, 4)), Number(yyyymmdd.slice(4, 6)) - 1, Number(yyyymmdd.slice(6, 8)));

/** The player's games with opponent, result and score from the team schedule. */
export const gameRows = (games: PlayerGame[], schedule: TeamGame[]): GameRow[] => {
  const byId = new Map(schedule.map((g) => [g.gameID, g]));
  return games.map((g) => {
    const [away, home] = g.gameID.split("_")[1].split("@");
    const atHome = home === g.team;
    const s = byId.get(g.gameID);
    const us = atHome ? s?.homePts : s?.awayPts;
    const them = atHome ? s?.awayPts : s?.homePts;
    const result = (atHome ? s?.homeResult : s?.awayResult) as "W" | "L" | undefined;
    return {
      gameID: g.gameID,
      date: dateOf(g.gameID.slice(0, 8)),
      opponent: atHome ? away : home,
      home: atHome,
      result: result === "W" || result === "L" ? result : undefined,
      score: us && them ? `${us}-${them}` : undefined,
      mins: g.mins,
      pts: Number(g.pts) || 0,
      reb: g.reb,
      ast: g.ast,
      stl: g.stl,
      blk: g.blk,
      to: g.TOV,
      fg: `${g.fgm}-${g.fga}`,
      tp: `${g.tptfgm}-${g.tptfga}`,
      ft: `${g.ftm}-${g.fta}`,
      plusMinus: g.plusMinus ?? "",
    };
  });
};

const short = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });

/**
 * A line about recent absences, or null:
 * "Back Dec 7 after missing 9 games." or "Hasn't played since Nov 11 (9 games)."
 */
export const availabilityNote = (games: PlayerGame[], schedule: TeamGame[]) => {
  if (!games.length) return null;
  const played = games.map((g) => g.gameID.slice(0, 8)); // newest first
  const done = schedule.filter((g) => g.gameStatus === "Completed").map((g) => g.gameDate);
  const sinceLast = done.filter((d) => d > played[0]).length;
  if (sinceLast >= 3) return `Hasn't played since ${short.format(dateOf(played[0]))} (${sinceLast} games).`;
  if (played.length >= 2) {
    const gap = done.filter((d) => d > played[1] && d < played[0]).length;
    if (gap >= 3) return `Back ${short.format(dateOf(played[0]))} after missing ${gap} games.`;
  }
  return null;
};

const POSITIONS: Record<string, string> = {
  PG: "Point guard",
  SG: "Shooting guard",
  SF: "Small forward",
  PF: "Power forward",
  C: "Center",
  G: "Guard",
  F: "Forward",
};
export const positionName = (pos?: string) => (pos ? POSITIONS[pos] ?? pos : "");

/** ".519" or "51.9" → "51.9"; "" for missing. */
export const pct1 = (v?: string | number | null) => {
  if (v === null || v === undefined || v === "") return "";
  const n = Number(v);
  if (!Number.isFinite(n)) return "";
  return (n <= 1 ? n * 100 : n).toFixed(1);
};

/** 2K tier colors: name → text color. */
export const BADGE_TIERS: [string, string][] = [
  ["Legend", "#b794f4"],
  ["Hall of Fame", "#ff8a8a"],
  ["Gold", "#f6e05e"],
  ["Silver", "#e2e8f0"],
  ["Bronze", "#f6ad55"],
];
export const badgeColor = (tier: string) => BADGE_TIERS.find(([t]) => tier.startsWith(t))?.[1] ?? "#c9c9cf";
export const badgeRank = (tier: string) => {
  const i = BADGE_TIERS.findIndex(([t]) => tier.startsWith(t));
  return i < 0 ? 99 : i;
};

/** Bar color for a 2K rating. */
export const ratingColor = (v: number) =>
  v >= 90 ? "#68d391" : v >= 80 ? "#4fd1c5" : v >= 70 ? "#ecc94b" : v >= 60 ? "#ed8936" : "#e05d5d";

/** Good and bad, for + / – marks and changes. */
export const GREEN = "#68d391";
export const RED = "#fc8181";
