import Player from "../../entities/Player";
import Stats from "../../entities/Stats";

export type View = "avg" | "tot" | "shoot";
type StatKey = keyof Stats;

export interface Column {
  key: StatKey;
  label: string;
  digits: number;
  /** Lower is better (turnovers): sorts ascending and never gets a leader highlight. */
  low?: boolean;
  /** Totals view: the per-game value times games played. */
  total?: boolean;
}

const c = (key: StatKey, label: string, digits = 1, extra: Partial<Column> = {}): Column => ({ key, label, digits, ...extra });

export const VIEWS: Record<View, { label: string; columns: Column[]; defaultSort: StatKey }> = {
  avg: {
    label: "Per game",
    defaultSort: "pts",
    columns: [
      c("gamesPlayed", "GP", 0),
      c("mins", "MIN"),
      c("pts", "PTS"),
      c("reb", "REB"),
      c("ast", "AST"),
      c("stl", "STL"),
      c("blk", "BLK"),
      c("TOV", "TO", 1, { low: true }),
      c("fgp", "FG%"),
      c("tptfgp", "3P%"),
      c("ftp", "FT%"),
    ],
  },
  tot: {
    label: "Totals",
    defaultSort: "pts",
    columns: [
      c("gamesPlayed", "GP", 0),
      ...(
        [
          ["mins", "MIN"],
          ["pts", "PTS"],
          ["reb", "REB"],
          ["ast", "AST"],
          ["stl", "STL"],
          ["blk", "BLK"],
          ["TOV", "TO"],
          ["fgm", "FGM"],
          ["tptfgm", "3PM"],
          ["ftm", "FTM"],
        ] as [StatKey, string][]
      ).map(([key, label]) => c(key, label, 0, { total: true, low: key === "TOV" })),
    ],
  },
  shoot: {
    label: "Shooting",
    defaultSort: "fgm",
    columns: [
      c("fgm", "FGM"),
      c("fga", "FGA"),
      c("fgp", "FG%"),
      c("tptfgm", "3PM"),
      c("tptfga", "3PA"),
      c("tptfgp", "3P%"),
      c("ftm", "FTM"),
      c("fta", "FTA"),
      c("ftp", "FT%"),
      c("effectiveShootingPercentage", "eFG%"),
      c("trueShootingPercentage", "TS%"),
    ],
  },
};

export const num = (v: unknown) => Number(v) || 0;
export const gp = (p: Player) => num(p.stats?.gamesPlayed);
export const value = (p: Player, col: Column) => num(p.stats?.[col.key]) * (col.total ? gp(p) : 1);

/** Players with fewer games than this don't lead a column or the team leader cards. */
export const MIN_GAMES = 8;

// A percentage leader needs enough season attempts: [attempts field, minimum].
const ATTEMPTS: Partial<Record<StatKey, [StatKey, number]>> = {
  fgp: ["fga", 50],
  tptfgp: ["tptfga", 30],
  ftp: ["fta", 20],
  effectiveShootingPercentage: ["fga", 50],
  trueShootingPercentage: ["fga", 50],
};

export const canLead = (p: Player, col: Column) => {
  if (gp(p) < MIN_GAMES) return false;
  const need = ATTEMPTS[col.key];
  return !need || num(p.stats?.[need[0]]) * gp(p) >= need[1];
};

/** A percentage with no attempts behind it shows as a dash rather than 0.0. */
export const display = (p: Player, col: Column) => {
  const need = ATTEMPTS[col.key];
  return need && !num(p.stats?.[need[0]]) ? "—" : value(p, col).toFixed(col.digits);
};

/** The best value in each column among eligible players, or null where nobody leads. */
export const columnBests = (players: Player[], columns: Column[]) =>
  columns.map((col) => {
    if (col.key === "gamesPlayed" || col.low) return null;
    const values = players.filter((p) => canLead(p, col)).map((p) => value(p, col));
    return values.length ? Math.max(...values) : null;
  });

const sum = (players: Player[], key: StatKey) => players.reduce((s, p) => s + num(p.stats?.[key]) * gp(p), 0);
const pct = (made: number, att: number) => (att ? ((made / att) * 100).toFixed(1) : "—");

/** The team row: team games, per-game averages or season totals from the players' numbers. */
export const teamRow = (players: Player[], view: View, games: number, ppg?: string): string[] => {
  const s = (k: StatKey) => sum(players, k);
  const per = (k: StatKey) => (games ? (s(k) / games).toFixed(1) : "—");
  const round = (k: StatKey) => Math.round(s(k)).toString();
  const fgp = pct(s("fgm"), s("fga"));
  const tpp = pct(s("tptfgm"), s("tptfga"));
  const ftp = pct(s("ftm"), s("fta"));
  if (view === "avg") {
    return [String(games), per("mins"), ppg || per("pts"), per("reb"), per("ast"), per("stl"), per("blk"), per("TOV"), fgp, tpp, ftp];
  }
  if (view === "tot") {
    return [String(games), ...(["mins", "pts", "reb", "ast", "stl", "blk", "TOV", "fgm", "tptfgm", "ftm"] as StatKey[]).map(round)];
  }
  const efg = pct(s("fgm") + 0.5 * s("tptfgm"), s("fga"));
  const ts = pct(s("pts"), 2 * (s("fga") + 0.44 * s("fta")));
  return [per("fgm"), per("fga"), fgp, per("tptfgm"), per("tptfga"), tpp, per("ftm"), per("fta"), ftp, efg, ts];
};

/** Team shooting from player totals. */
export const teamShooting = (players: Player[]) => ({
  fgp: pct(sum(players, "fgm"), sum(players, "fga")),
  tpp: pct(sum(players, "tptfgm"), sum(players, "tptfga")),
});

/** "2026-27": the season starts in October. */
export const seasonLabel = (d = new Date()) => {
  const start = d.getMonth() >= 9 ? d.getFullYear() : d.getFullYear() - 1;
  return `${start}-${String((start + 1) % 100).padStart(2, "0")}`;
};
