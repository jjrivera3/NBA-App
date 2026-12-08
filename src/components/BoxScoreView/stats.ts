import { BoxScoreCompetitor, BoxScoreData, Player } from "../../entities/BoxScoreTypes";

export type Athlete = Player["statistics"][0]["athletes"][0];

/** Columns of the player table, in order; FG/3PT/FT come as "made-attempted". */
export const COLUMNS = ["MIN", "PTS", "REB", "AST", "FG", "3PT", "FT", "TO", "STL", "BLK", "PF", "+/-"];

/** The athlete's value for a column name, or "" when the feed lacks it. */
export const statOf = (names: string[], stats: string[], col: string) => {
  const i = names.indexOf(col);
  return i >= 0 ? stats[i] ?? "" : "";
};

/** "7-15" → "46.7%"; "" when nothing was attempted. */
export const pct = (madeAttempted = "") => {
  const [m, a] = madeAttempted.split("-").map(Number);
  return a ? `${((m / a) * 100).toFixed(1)}%` : "";
};

export const hex = (c?: string) => (c ? (c.startsWith("#") ? c : `#${c}`) : "#3a3b42");

export interface Side {
  homeAway: "home" | "away";
  abv: string;
  name: string;
  color: string;
  score: number;
  record?: string;
  linescores: string[];
  players?: Player;
  team?: BoxScoreData["teams"][0];
}

const ptsTotal = (p?: Player) => {
  const g = p?.statistics[0];
  return g ? Number(statOf(g.names, g.totals, "PTS")) || 0 : 0;
};

/** Away and home, each with header facts, players and team stats. */
export const sides = (data: BoxScoreData): [Side, Side] => {
  const build = (homeAway: "home" | "away"): Side => {
    const team = data.teams.find((t) => t.homeAway === homeAway);
    const comp: BoxScoreCompetitor | undefined = data.game?.competitors?.find((c) => c.homeAway === homeAway);
    const abv = comp?.abbreviation ?? team?.team.abbreviation ?? "";
    const players =
      data.players.find((p) => p.team.abbreviation === abv) ?? data.players[homeAway === "away" ? 0 : 1];
    return {
      homeAway,
      abv,
      name: comp?.name ?? team?.team.displayName ?? abv,
      color: hex(comp?.color ?? team?.team.color),
      score: comp?.score ? Number(comp.score) : ptsTotal(players),
      record: comp?.record,
      linescores: comp?.linescores ?? [],
      players,
      team,
    };
  };
  return [build("away"), build("home")];
};

/** The top athlete in a column for one team (ignores DNPs). */
export const topIn = (p: Player | undefined, col: string) => {
  const g = p?.statistics[0];
  if (!g) return null;
  let best: { a: Athlete; v: number } | null = null;
  for (const a of g.athletes) {
    if (a.didNotPlay) continue;
    const v = Number(statOf(g.names, a.stats, col));
    if (!Number.isNaN(v) && (!best || v > best.v)) best = { a, v };
  }
  return best;
};

/** A team color that shows on the dark panels: very dark ones are lifted toward white. */
export const onDark = (color: string) => {
  const n = parseInt(color.slice(1, 7), 16);
  if (Number.isNaN(n)) return color;
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255];
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  if (lum > 0.3) return color;
  const mix = (c: number) => Math.round(c + (255 - c) * 0.45).toString(16).padStart(2, "0");
  return `#${mix(r)}${mix(g)}${mix(b)}`;
};
